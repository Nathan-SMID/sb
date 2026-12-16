/**
 * MESSAGE CREATE EVENT HANDLER
 *
 * This event handler processes all incoming messages and handles various
 * automated features including:
 * - AFK (Away From Keyboard) system management
 * - Stalk logging for monitored users
 * - Clownify reactions for targeted users
 * - Bad reply automation for troll commands
 * - Direct message logging
 *
 * The handler runs for every message sent in servers where the selfbot
 * has access, enabling comprehensive message monitoring and automation.
 *
 * @module events/messageCreate
 * @author faiz4sure
 */

import chalk from "chalk";
import fs from "fs";
import path from "path";
import { readAfkData, writeAfkData } from "../utils/afkHandler.js";
import { formatTime, log, loadConfig } from "../utils/functions.js";
import { clownifySessions } from "../commands/fun/clownify.js";
import { badReplySessions, getBadReplies } from "../commands/troll/badreply.js";
import { handleAiAfkMessage, isAiAfkNotification } from "../commands/AI/aiafk.js";
import StalkManager from "../utils/StalkManager.js";
import { logMessageToFile } from "../utils/MessageLogger.js";
import { recordMessage } from "../utils/GhostPing.js";
import { checkMessage, handleViolation } from "../utils/AntiRaid.js";
import { loadChat } from "../utils/ChatSettings.js";

const TYPO_FIXES = { "jai": "j'ai", "cest": "c'est", "ca": "ça", "plusieur": "plusieurs", "quandmeme": "quand même", "nimporte": "n'importe" };
function autoCorrectText(text) {
  let out = text;
  for (const [bad, good] of Object.entries(TYPO_FIXES)) {
    out = out.replace(new RegExp(`\\b${bad}\\b`, "gi"), good);
  }
  return out;
}

function loadAutoReplies() {
  try {
    const p = path.join(process.cwd(), "data", "autoreplies.json");
    if (!fs.existsSync(p)) return [];
    const raw = JSON.parse(fs.readFileSync(p, "utf8"));
    return Array.isArray(raw.rules) ? raw.rules : [];
  } catch (e) {
    return [];
  }
}

export default {
  name: "messageCreate",
  once: false,

  /**
   * Handle incoming message events
   *
   * @async
   * @function execute
   * @param {Client} client - Discord.js client instance
   * @param {Message} message - The message that was created
   * @description Processes every new message for AFK management, stalk logging,
   *              automated reactions, and other selfbot features. Includes
   *              filtering to prevent bot loops and unwanted triggers.
   */
  execute: async (client, message) => {
    // Skip processing messages from bots to prevent loops
    if (message.author.bot) return;

    // Ghost ping tracking
    recordMessage(message);

    // Antiraid filters
    try {
      if (message.author.id !== client.user.id && !message.content.startsWith(client.prefix || "+")) {
        const reason = checkMessage(client, message);
        if (reason) {
          await handleViolation(client, message, reason);
          return;
        }
      }
    } catch (e) {}

    // ── AI AFK handler (runs before normal AFK so it can intercept own messages)
    await handleAiAfkMessage(client, message);

    // Load current AFK data from storage
    const afkData = readAfkData();

    // Define message prefixes that should not trigger AFK removal
    // This prevents the bot's own messages from removing AFK status
    const afkIgnorePrefixes = [
      "> 👋 Welcome back!",
      "> ✅ You are now AFK.",
      "> ❌ **Error:**",
      "> 😴",
      "> 👋 **Welcome back!",
      "> 🤖 **[AI AFK Mode]",
    ];

    // Also skip if the content looks like an AI AFK notification
    if (isAiAfkNotification(message.content)) return;

    // Check if message starts with ignored prefixes to prevent AFK removal loops
    if (
      afkIgnorePrefixes.some((prefix) => message.content.startsWith(prefix))
    ) {
      return;
    }

    // Handle AFK status removal when user sends a message
    if (
      afkData[message.author.id] &&
      !afkIgnorePrefixes.some((prefix) => message.content.startsWith(prefix))
    ) {
      const afkInfo = afkData[message.author.id];
      delete afkData[message.author.id];
      writeAfkData(afkData);

      // Calculate how long the user was AFK
      const timeAfk = formatTime(Date.now() - afkInfo.timestamp);
      await message.channel.send(
        `> 👋 Welcome back! You were AFK for ${timeAfk}.`
      );
      return;
    }

    // Collect mentioned users and replied-to users for AFK checking
    const mentionedUsers = new Set();

    // Add mentioned users
    if (message.mentions.users.size > 0) {
      message.mentions.users.forEach((user) => mentionedUsers.add(user));
    }

    // Add replied-to user
    if (message.reference && message.reference.messageId) {
      try {
        const repliedToMessage = await message.channel.messages.fetch(
          message.reference.messageId
        );
        if (repliedToMessage && repliedToMessage.author) {
          mentionedUsers.add(repliedToMessage.author);
        }
      } catch (error) {
        // Could not fetch replied to message
      }
    }

    // Check AFK status for all mentioned/replied-to users
    for (const user of mentionedUsers) {
      if (afkData[user.id]) {
        const afkInfo = afkData[user.id];
        const timeAfk = formatTime(Date.now() - afkInfo.timestamp);
        await message.channel.send(
          `> 😴 **${user.username}** is currently AFK: ${afkInfo.reason} (${timeAfk} ago).`
        );
      }
    }

    // Handle clownify reactions
    const guildId = message.guild?.id || "dm";
    const sessionKey = `${message.author.id}:${guildId}`;

    if (clownifySessions.has(sessionKey)) {
      const sessionData = clownifySessions.get(sessionKey);
      try {
        await message.react("🤡");
        sessionData.messageCount++;
        log(
          `Clownified message from ${message.author.username} (${sessionData.messageCount} total)`,
          "debug"
        );
      } catch (error) {
        log(
          `Failed to clownify message from ${message.author.username}: ${error.message}`,
          "warn"
        );

        // If we can't react (permissions lost), stop the session
        if (error.status === 403) {
          if (sessionData.task) {
            sessionData.task.stop();
          }
          clownifySessions.delete(sessionKey);
          log(
            `Stopped clownify session for ${message.author.username} due to missing permissions`,
            "debug"
          );
        }
      }
    }

    // Handle bad reply sessions
    if (badReplySessions.has(sessionKey)) {
      const sessionData = badReplySessions.get(sessionKey);
      if (sessionData.type === "normal") {
        try {
          // Get bad replies from config or defaults
          const badReplies = getBadReplies();

          // Get a random bad reply
          const randomReply =
            badReplies[Math.floor(Math.random() * badReplies.length)];

          // Reply to the message
          await message.channel.send(randomReply);
          sessionData.replyCount++;

          log(
            `Bad replied to ${message.author.username} (${sessionData.replyCount} total)`,
            "debug"
          );
        } catch (error) {
          log(
            `Failed to bad reply to ${message.author.username}: ${error.message}`,
            "warn"
          );

          // If we can't reply (permissions lost), stop the session
          if (error.status === 403) {
            if (sessionData.task) {
              sessionData.task.stop();
            }
            badReplySessions.delete(sessionKey);
            log(
              `Stopped bad reply session for ${message.author.username} due to missing permissions`,
              "debug"
            );
          }
        }
      }
    }

    // Handle stalk logging for message sent
    if (StalkManager.isStalking(message.author.id)) {
      const attachments =
        message.attachments.size > 0
          ? Array.from(message.attachments.values()).map((att) => att.name)
          : [];

      StalkManager.logMessageEvent(message.author.id, "MESSAGE_SENT", {
        guildName: message.guild?.name,
        channelName: message.channel.name,
        content: message.content,
        attachments: attachments,
      });
    }

    // Auto replies
    try {
      const prefix = client.prefix || "+";
      if (!message.content.startsWith(prefix)) {
        const rules = loadAutoReplies();
        const lower = message.content.toLowerCase();
        for (const r of rules) {
          if (r.trigger && lower.includes(String(r.trigger).toLowerCase())) {
            await message.channel.send(r.reply).catch(() => {});
            break;
          }
        }
      }
    } catch (e) {}

    // Chat automations
    try {
      const chat = loadChat();
      if (chat.autocorrect && message.author.id === client.user.id) {
        const fixed = autoCorrectText(message.content || "");
        if (fixed !== message.content) await message.edit(fixed).catch(() => {});
      }
      if (chat.autotrad && chat.autotrad !== "off" && message.author.id !== client.user.id && !message.content.startsWith(client.prefix || "+")) {
        const { default: AIManager } = await import("../utils/AIManager.js");
        const answer = await AIManager.generateContent(`Traduis en ${chat.autotrad}. Réponds uniquement par la traduction: ${message.content}`);
        if (answer) await message.channel.send(String(answer)).catch(() => {});
      }
      const ad = chat.autodeletemsg || {};
      if (ad.enabled && message.author.id === client.user.id) {
        const isDM = message.channel.type === "DM";
        const ok = ad.scope === "both" || (ad.scope === "dm" && isDM) || (ad.scope === "server" && !isDM);
        if (ok) setTimeout(() => message.delete().catch(() => {}), Math.max(Number(ad.duration) || 60, 1) * 1000);
      }
    } catch (e) {}

    // Message logging to disk
    try {
      const cfg = loadConfig();
      const ml = cfg.selfbot?.message_logs || {};
      if (ml.enabled && !ml.ignored_channel_ids?.includes(message.channel.id) && !ml.ignored_user_ids?.includes(message.author.id)) {
        logMessageToFile(message);
      }
    } catch (e) {}

    // Log direct messages if enabled in config
    if (message.channel.type === "DM") {
      const config = loadConfig();
      if (config.selfbot.dm_logs) {
        console.log(
          chalk.blue(`[DM] ${message.author.tag}: ${message.content}`)
        );
      }
    }
  },
};
