import { getStalkSessions } from "../utils/PrevKit.js";

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    if (!message.author?.id || message.author.id === client.user?.id) return;
    try {
      const sessions = getStalkSessions().filter(session => session.userId === message.author.id);
      if (!sessions.length) return;

      const embeds = [...(message.embeds || [])]
        .map(embed => embed.description || embed.title || "")
        .filter(Boolean)
        .join("\n");
      const attachments = [...(message.attachments?.values() || [])]
        .map(attachment => attachment.url || attachment.proxyURL)
        .filter(Boolean)
        .join("\n");
      const body = [message.content, embeds, attachments].filter(Boolean).join("\n").slice(0, 1800);
      if (!body) return;
      const payload = `> **<@${message.author.id}> dans <#${message.channel.id}>**\n${body}`;

      for (const session of sessions) {
        const channel = client.channels?.cache?.get(session.channelId);
        if (channel?.send) await channel.send(payload).catch(() => {});
      }
    } catch (e) {}
  },
};
