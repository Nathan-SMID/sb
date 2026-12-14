import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "reactionrole",
  description: "Attribue un rôle via une réaction",
  aliases: ["rr", "reactrole"],
  usage: "reactionrole add <messageId> <emoji> <@role> | remove <messageId> <emoji> | list",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageRoles"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();

    if (sub === "list") {
      if (!cfg.reactionroles.length) return message.channel.send("> ℹ️ Aucun reaction role.");
      const lines = cfg.reactionroles.map((r, i) =>
        `**${i + 1}.** ${r.emoji} → <@&${r.roleId}> (msg \`${r.messageId}\`)`
      );
      return message.channel.send(`> 🎭 **Reaction roles**\n\n${lines.join("\n")}`);
    }

    if (sub === "add") {
      const messageId = (args[1] || "").replace(/\D/g, "");
      const emoji = args[2];
      const role = message.mentions?.roles?.first();
      if (!messageId || !emoji || !role) {
        return message.channel.send(`> ❌ Usage : \`${client.prefix}reactionrole add <messageId> <emoji> <@role>\``);
      }
      cfg.reactionroles.push({ messageId, emoji, roleId: role.id, channelId: message.channel.id });
      saveServers();
      return message.channel.send(`> ✅ Réaction **${emoji}** → <@&${role.id}> sur le message \`${messageId}\`.`);
    }

    if (sub === "remove") {
      const messageId = (args[1] || "").replace(/\D/g, "");
      const emoji = args[2];
      const before = cfg.reactionroles.length;
      cfg.reactionroles = cfg.reactionroles.filter(r => !(r.messageId === messageId && r.emoji === emoji));
      saveServers();
      return message.channel.send(
        cfg.reactionroles.length < before
          ? "> 🗑️ Reaction role supprimé."
          : "> ❌ Aucun reaction role correspondant."
      );
    }

    return message.channel.send(
      `> 🎭 **Reaction role**\n` +
        `> \`${client.prefix}reactionrole add <messageId> <emoji> <@role>\`\n` +
        `> \`${client.prefix}reactionrole remove <messageId> <emoji>\`\n` +
        `> \`${client.prefix}reactionrole list\``
    );
  },
};
