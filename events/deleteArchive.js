import { addMessageLog } from "../utils/MessageLogStore.js";

export default {
  name: "messageDelete",
  once: false,

  execute: async (client, message) => {
    if (!message?.author || message.author.bot) return;
    if (message.author.id === client.user?.id) return;

    try {
      addMessageLog({
        type: "delete",
        at: Date.now(),
        guildId: message.guild?.id || null,
        channelId: message.channel?.id || null,
        authorId: message.author.id,
        authorTag: message.author.tag || message.author.username,
        content: String(message.content || "").slice(0, 1500),
        attachments: message.attachments?.size || 0,
      });
    } catch {
      // stockage indisponible
    }
  },
};
