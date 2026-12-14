import { loadTroll } from "../utils/TrollKit.js";

export default {
  name: "voiceStateUpdate",
  once: false,

  async execute(client, oldState, newState) {
    try {
      const guildId = newState?.guild?.id || oldState?.guild?.id;
      if (!guildId) return;
      const userId = newState?.id || oldState?.id;
      if (!userId || userId === client.user?.id) return;
      const data = loadTroll();

      const lock = data.lockuser?.[guildId];
      if (lock?.active && lock.targetId === userId && newState?.channelId && newState.channelId !== lock.channelId) {
        const member = await newState.guild.members.fetch(userId).catch(() => null);
        if (member?.voice?.channelId) await member.voice.setChannel(lock.channelId).catch(() => {});
        return;
      }

      const laisse = data.laisse?.[guildId];
      if (laisse?.active && laisse.targetId === userId && newState?.channelId && newState.channelId !== laisse.channelId) {
        const member = await newState.guild.members.fetch(userId).catch(() => null);
        if (member?.voice?.channelId) await member.voice.setChannel(laisse.channelId).catch(() => {});
        return;
      }
    } catch (e) {}
  },
};
