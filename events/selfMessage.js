import {
  getSelfConfig,
  loadStore,
  saveStore,
  sendLogEvent,
} from "../utils/SelfKit.js";

const counterRecent = new Set();
const triageGreeted = new Set();

async function react(message, emoji) {
  if (!emoji) return false;
  try {
    await message.react(emoji);
    return true;
  } catch (e) {
    return false;
  }
}

function componentsOf(message) {
  const rows = message.components || [];
  return rows.flatMap(row => row.components || []);
}

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    const selfId = client.user?.id;
    const isSelf = !!selfId && message.author?.id === selfId;

    try {
      const rules = loadStore("autoreact.json", { rules: [] }).rules || [];
      for (const rule of rules) {
        if (!rule.emoji) continue;
        if (!isSelf && message.author?.bot && rule.ignoreBots) continue;
        if (rule.channelId && rule.channelId !== message.channel.id) continue;
        if (rule.match && !String(message.content || "").toLowerCase().includes(String(rule.match).toLowerCase())) continue;
        if (rule.embedOnly && !(message.embeds || []).length) continue;
        await react(message, rule.emoji);
      }
    } catch (e) {}

    try {
      if (!isSelf && message.author?.id) {
        const targets = loadStore("superreact.json", { targets: {} }).targets || {};
        const target = targets[message.author.id];
        if (target?.enabled) await react(message, target.emoji);
      }
    } catch (e) {}

    try {
      if (isSelf) {
        const self = loadStore("selfreact.json", { enabled: false, emoji: "" });
        if (self.enabled && self.emoji) await react(message, self.emoji);
      }
    } catch (e) {}

    try {
      const autobutton = loadStore("autobutton.json", { channels: [] });
      if (autobutton.channels.includes(message.channel.id)) {
        const button = componentsOf(message).find(component => component.type === 2 || component.customId);
        if (button) {
          try {
            if (typeof button.click === "function") await button.click();
            else if (typeof message.clickButton === "function") await message.clickButton(button.customId);
            else if (client.api?.interactions) {
              await client.api.interactions.post({ data: { type: 3, custom_id: button.customId, message_id: message.id, application_id: "0", session_id: client.sessionId || "0" } });
            }
          } catch (e) {}
        }
      }
    } catch (e) {}

    try {
      const compteur = loadStore("autocompteur.json", { channels: [], enabled: true });
      if (compteur.enabled && !isSelf && !message.author?.bot && compteur.channels.includes(message.channel.id)) {
        const key = `${message.channel.id}:${message.id}`;
        if (!counterRecent.has(key)) {
          counterRecent.add(key);
          setTimeout(() => counterRecent.delete(key), 1500);
          await message.channel.send("+1").catch(() => {});
        }
      }
    } catch (e) {}

    try {
      const autogw = loadStore("autogw.json", { enabled: false, ignored: [] });
      if (autogw.enabled && !isSelf && !autogw.ignored.includes(message.channel.id)) {
        const embeds = message.embeds || [];
        const text = [message.content, ...embeds.map(embed => `${embed.title || ""} ${embed.description || ""}`)]
          .join(" ")
          .toLowerCase();
        const hasParty = (message.reactions?.cache || []).some(reaction => reaction.emoji?.name === "🎉");
        if (/giveaway|concours|giveaway|🎉/.test(text) || hasParty) await react(message, "🎉");
      }
    } catch (e) {}

    try {
      const selfdel = loadStore("selfdel.json", { delay: 0 });
      if (isSelf && selfdel.delay > 0) {
        const wait = Math.min(Math.max(Number(selfdel.delay) || 0, 1) * 1000, 86400000);
        setTimeout(() => message.delete().catch(() => {}), wait);
      }
    } catch (e) {}

    try {
      if (getSelfConfig().flags?.activity) {
        const data = loadStore("activity-log.json", { entries: [] });
        data.entries = (data.entries || []).slice(-499);
        data.entries.push({
          userId: message.author?.id,
          date: new Date().toISOString(),
          name: "MESSAGE_CREATE",
          guildId: message.guild?.id || null,
          channelId: message.channel?.id || null,
        });
        saveStore("activity-log.json", data);
      }
    } catch (e) {}

    try {
      if (message.channel.type === "DM" && !isSelf && !message.author?.bot) {
        const triage = loadStore("dmtriage.json", { enabled: false, mode: "autoaccept", message: "", trusted: [] });
        if (triage.enabled) {
          if (triage.mode === "reject") {
            await message.delete().catch(() => {});
          } else if (triage.mode === "accept" && triage.message && !triageGreeted.has(message.author.id)) {
            triageGreeted.add(message.author.id);
            setTimeout(() => triageGreeted.delete(message.author.id), 3600000);
            await message.channel.send(triage.message).catch(() => {});
            if (!triage.trusted.includes(message.author.id)) triage.trusted.push(message.author.id);
            saveStore("dmtriage.json", triage);
          }
          await sendLogEvent("dm", {
            description: `MP de <@${message.author.id}>`,
            fields: [{ name: "Mode", value: triage.mode }],
          });
        } else {
          await sendLogEvent("dm", { description: `MP de <@${message.author.id}>` });
        }
      }
    } catch (e) {}

    try {
      if (message.channel.type === "DM" && isSelf) {
        await sendLogEvent("dmsent", { description: message.content || "(message sans texte)" });
      }
      if (!isSelf && message.mentions?.users?.has(client.user?.id)) {
        await sendLogEvent("mentions", {
          description: `Mention de <@${message.author.id}>`,
          fields: [{ name: "Salon", value: `<#${message.channel.id}>` }],
        });
      }
    } catch (e) {}
  },
};
