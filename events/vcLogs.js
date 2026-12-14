export default {
  name: "voiceStateUpdate",
  once: false,

  async execute(client, oldState, newState) {
    try {
      if (!client.vcLogs) client.vcLogs = [];
      const userId = newState?.id || oldState?.id;
      if (!userId) return;
      const oldCh = oldState?.channelId;
      const newCh = newState?.channelId;
      if (oldCh === newCh) return;
      if (newCh) client.vcLogs.push({ userId, channelId: newCh, action: "joined", at: Date.now() });
      if (oldCh && !newCh) client.vcLogs.push({ userId, channelId: oldCh, action: "left", at: Date.now() });
      if (client.vcLogs.length > 500) client.vcLogs = client.vcLogs.slice(-300);
    } catch (e) {}
  },
};
