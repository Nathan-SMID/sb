import { bumpChannel } from "../utils/TrackerKit.js";

export default {
  name: "messageCreate",
  once: false,

  execute: async (client, message) => {
    try {
      if (!message?.guild || message.author?.bot) return;
      if (message.author.id === client.user?.id) return;
      bumpChannel(message.guild.id, message.channel.id);
    } catch {
      // comptage ignoré
    }
  },
};
