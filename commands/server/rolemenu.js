import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "rolemenu",
  description: "Crée un menu de rôles réactionnel dans le salon",
  aliases: ["rolemenuadd", "rmenu"],
  usage: "rolemenu <emoji> @role [emoji @role ...]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageRoles"],
  cooldown: 6,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    if (!args.length) {
      return message.channel.send(
        `> ℹ️ \`${client.prefix}rolemenu ⭐ @role 🎮 @autre\`. Les rôles sont donnés/retirés par réaction.`
      );
    }

    if (args[0].toLowerCase() === "list") {
      const cfg = getGuildConfig(message.guild.id);
      const menus = Object.values(cfg.rolemenus || {});
      if (!menus.length) return message.channel.send("> 📭 Aucun menu de rôles.");
      const lines = menus.slice(0, 10).map((m) => `> • message \`${m.messageId}\` — ${Object.keys(m.entries || {}).join(" ")}`);
      return message.channel.send(`> 🎭 **Menus de rôles** (${menus.length})\n${lines.join("\n")}`);
    }

    const entries = {};
    const lines = [];
    for (let i = 0; i + 1 < args.length; i += 2) {
      const emoji = args[i];
      const role = message.mentions?.roles?.first() || message.guild.roles.cache.get(args[i + 1].replace(/[<@&>]/g, ""));
      if (!role) continue;
      entries[emoji] = role.id;
      lines.push(`> ${emoji} — <@&${role.id}>`);
      if (message.mentions?.roles?.first()) args.splice(i + 2, 1);
    }

    if (!Object.keys(entries).length) {
      return message.channel.send("> ⚠️ Aucun couple emoji/rôle valide. Utilise des mentions de rôles.");
    }

    const sent = await message.channel.send(
      `> 🎭 **Menu de rôles**\n${lines.join("\n")}\n> Réagis pour obtenir ou retirer un rôle.`
    );

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.rolemenus) cfg.rolemenus = {};
    cfg.rolemenus[sent.id] = { messageId: sent.id, channelId: message.channel.id, entries };
    saveServers();

    for (const emoji of Object.keys(entries)) {
      try { await sent.react(emoji); } catch { /* emoji indisponible */ }
    }

    await message.channel.send(`> ✅ Menu créé (message \`${sent.id}\`).`);
  },
};
