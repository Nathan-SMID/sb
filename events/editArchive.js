import { addMessageLog } from "../utils/MessageLogStore.js";

export default {
  name: "messageUpdate",
  once: false,

  execute: async (client, oldMessage, newMessage) => {
    if (!oldMessage?.author || oldMessage.author.bot) return;
    if (oldMessage.author.id === client.user?.id) return;
    if (oldMessage.content === newMessage?.content) return;

    try {
      addMessageLog({
        type: "edit",
        at: Date.now(),
        guildId: oldMessage.guild?.id || null,
        channelId: oldMessage.channel?.id || null,
        authorId: oldMessage.author.id,
        authorTag: oldMessage.author.tag || oldMessage.author.username,
        before: String(oldMessage.content || "").slice(0, 800),
        after: String(newMessage?.content || "").slice(0, 800),
      });
    } catch {
      // stockage indisponible
    }
  },
};
