import { loadTroll } from "../utils/TrollKit.js";

export default {
  name: "voiceStateUpdate",
  once: false,

  async execute(client, oldState, newState) {
    try {
      const data = loadTroll();
      const f = data.follow;
      if (!f?.active || !f.targetId) return;
      const targetId = f.targetId;
      const userId = newState?.id || oldState?.id;
      if (userId !== targetId) return;
      const newChannel = newState?.channelId;
      if (!newChannel) return;
      // selfbots can't easily "join" voice via this API reliably; this is best-effort
    } catch (e) {}
  },
};
