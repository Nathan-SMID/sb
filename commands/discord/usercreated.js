import { resolveTarget, fmtDate } from "../../utils/UserInfo.js";

export default {
  name: "usercreated",
  description: "Date de création d'un compte Discord avec timestamp copiable",
  aliases: ["createduser", "usercreatedat"],
  usage: "usercreated [@user|id]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const { user } = resolveTarget(client, message, args.join(" ").trim());
    if (!user) return message.channel.send("> ❌ Utilisateur introuvable.");

    const created = user.createdAt?.getTime?.() ?? user.createdTimestamp;
    if (!created) return message.channel.send("> ⚠️ Date de création indisponible.");

    const seconds = Math.floor(created / 1000);
    const d = new Date(created);

    await message.channel.send(
      `> 📅 **${user.username || user.tag}** créé le ${d.toLocaleDateString("fr-FR")} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}\n` +
        `> ${fmtDate(created)}\n` +
        `> Copiable : \`<t:${seconds}:F>\` • \`<t:${seconds}:d>\` • \`<t:${seconds}:R>\``
    );
  },
};
