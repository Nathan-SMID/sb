import { loadUtility } from "../utils/ToolKit.js";

const lastSent = new Map();

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    if (!message?.channel?.id) return;
    if (!message.author?.id || message.author.id === client.user?.id) return;
    try {
      const data = loadUtility();
      const repeat = data.repeats?.[message.channel.id];
      if (!repeat) return;
      if (repeat.userId && repeat.userId !== message.author.id) return;

      const now = Date.now();
      const key = `${message.channel.id}:${repeat.targetChannelId}`;
      if (now - (lastSent.get(key) || 0) < 1200) return;
      lastSent.set(key, now);

      const channel = client.channels?.cache?.get(repeat.targetChannelId)
        || await client.channels?.fetch?.(repeat.targetChannelId).catch(() => null);
      if (channel?.send) await channel.send(repeat.text).catch(() => {});
    } catch (e) {}
  },
};
