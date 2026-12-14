import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "autorole",
  description: "Définit un rôle automatique à l'arrivée d'un membre",
  aliases: ["joinrole"],
  usage: "autorole <@role|off>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageRoles"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const cfg = getGuildConfig(message.guild.id);

    const arg = (args[0] || "").toLowerCase();
    if (!arg) {
      return message.channel.send(
        cfg.autorole
          ? `> 🎭 Autorole actuel : <@&${cfg.autorole}>`
          : `> ℹ️ Aucun autorole. Définis-en un : \`${client.prefix}autorole @role\``
      );
    }

    if (arg === "off" || arg === "none" || arg === "clear") {
      cfg.autorole = null;
      saveServers();
      return message.channel.send("> 🗑️ Autorole désactivé.");
    }

    const role = message.mentions?.roles?.first();
    if (!role) return message.channel.send(`> ❌ Mentionne un rôle : \`${client.prefix}autorole @role\``);

    cfg.autorole = role.id;
    saveServers();
    await message.channel.send(`> ✅ Autorole défini sur **${role.name}**.`);
  },
};
