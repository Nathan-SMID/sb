import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "verifypanel",
  description: "Crée un panneau de vérification par réaction",
  aliases: ["verifyset", "verifypanelset"],
  usage: "verifypanel [@rôle] [emoji] [message]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageRoles"],
  cooldown: 8,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();

    if (sub === "off") {
      if (cfg.verify) cfg.verify.enabled = false;
      saveServers();
      return message.channel.send("> 🔐 Panneau de vérification désactivé.");
    }

    const role = message.mentions?.roles?.first() || null;
    const emoji = args.find((a) => /^[\p{Extended_Pictographic}\u200d\ufe0f]+$/u.test(a)) || "✅";
    const text = args.filter((a) => a !== emoji && !/^<@&/.test(a)).join(" ").trim().slice(0, 500) ||
      "Réagis avec ✅ pour accéder au serveur.";

    const sent = await message.channel.send(
      `> 🔐 **Vérification**\n${text}\n> Réaction : ${emoji}`
    );

    cfg.verify = {
      enabled: true,
      messageId: sent.id,
      channelId: message.channel.id,
      roleId: role?.id || null,
      emoji,
      text,
    };
    saveServers();

    try { await sent.react(emoji); } catch { /* emoji indisponible */ }

    await message.channel.send(
      `> ✅ Panneau créé (message \`${sent.id}\`)${role ? ` — rôle <@&${role.id}>` : " — aucun rôle précisé"}.`
    );
  },
};
