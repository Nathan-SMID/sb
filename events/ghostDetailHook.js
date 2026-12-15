import { checkDeleted } from "../utils/GhostPing.js";
import { addGhost } from "../utils/GhostDetailStore.js";

export default {
  name: "messageDelete",
  once: false,

  execute: async (client, message) => {
    try {
      const record = checkDeleted(message?.id);
      if (!record) return;
      addGhost({
        at: Date.now(),
        guildId: message.guild?.id || null,
        channelId: message.channel?.id || record.channelId || null,
        authorTag: record.authorTag,
        mentions: record.mentions || [],
        content: String(record.content || "").slice(0, 800),
      });
    } catch {
      // enregistrement ignoré
    }
  },
};
