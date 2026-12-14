import { getGuildConfig } from "../utils/ServerConfig.js";

function emojiKey(emoji) {
  if (!emoji) return "";
  if (emoji.id) return `${emoji.name}:${emoji.id}`;
  return emoji.name;
}

export default {
  name: "messageReactionAdd",
  once: false,

  execute: async (client, reaction, user) => {
    try {
      if (user?.bot || user?.id === client.user?.id) return;
      const message = reaction.message?.partial ? await reaction.message.fetch() : reaction.message;
      if (!message?.guild) return;

      const cfg = getGuildConfig(message.guild.id);
      if (!cfg.reactionroles?.length) return;

      const key = emojiKey(reaction.emoji);
      const match = cfg.reactionroles.find(r =>
        r.messageId === message.id &&
        (r.emoji === key || r.emoji === reaction.emoji?.name || r.emoji === reaction.emoji?.toString())
      );
      if (!match) return;

      const member = message.guild.members.cache.get(user.id)
        || await message.guild.members.fetch(user.id).catch(() => null);
      if (!member) return;

      if (!member.roles.cache.has(match.roleId)) {
        await member.roles.add(match.roleId).catch(() => {});
      }
    } catch (e) {
      // silencieux
    }
  },
};
