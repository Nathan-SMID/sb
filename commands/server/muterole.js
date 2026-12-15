import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "muterole",
  description: "Configure le rôle de muet du serveur",
  aliases: ["mutrole", "setmuterole"],
  usage: "muterole [@rôle | create | off]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageRoles"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();

    if (!sub || sub === "show") {
      return message.channel.send(
        cfg.muteroleId
          ? `> 🔇 Rôle de muet : <@&${cfg.muteroleId}> (\`${cfg.muteroleId}\`)`
          : "> 🔇 Aucun rôle de muet configuré."
      );
    }

    if (sub === "off") {
      cfg.muteroleId = null;
      saveServers();
      return message.channel.send("> 🔇 Rôle de muet retiré.");
    }

    if (sub === "create") {
      try {
        const role = await message.guild.roles.create({
          name: "Muet",
          color: 0x808080,
          reason: "Rôle de muet configuré",
          permissions: [],
        });
        cfg.muteroleId = role.id;
        saveServers();
        return message.channel.send(`> ✅ Rôle <@&${role.id}> créé. Pense à positionner ses permissions dans les salons.`);
      } catch (err) {
        return message.channel.send(`> ❌ Création impossible (${err.message}).`);
      }
    }

    const role = message.mentions?.roles?.first() || message.guild.roles.cache.get(sub.replace(/[<@&>]/g, ""));
    if (!role) return message.channel.send("> ⚠️ Mentionne un rôle ou utilise `create`.");

    cfg.muteroleId = role.id;
    saveServers();
    await message.channel.send(`> 🔇 Rôle de muet : <@&${role.id}>.`);
  },
};
