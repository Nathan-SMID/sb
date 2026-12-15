import { resolveTarget, fmtDate, humanDuration } from "../../utils/UserInfo.js";

export default {
  name: "accountage",
  description: "Âge d'un compte Discord",
  aliases: ["accountold", "anciennete"],
  usage: "accountage [@user|id]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const { user } = resolveTarget(client, message, args.join(" ").trim());
    if (!user) return message.channel.send("> ❌ Utilisateur introuvable.");

    const created = user.createdAt?.getTime?.() ?? user.createdTimestamp;
    if (!created) return message.channel.send("> ⚠️ Date de création indisponible.");

    const age = Date.now() - created;
    const days = Math.floor(age / 86400000);

    await message.channel.send(
      `> 🎂 **${user.username || user.tag}** — ${humanDuration(age)}\n` +
        `> Créé le ${fmtDate(created)}\n` +
        `> Soit ${days.toLocaleString("fr-FR")} jour(s)\n` +
        `> ${days < 30 ? "🟡 Compte très récent" : days < 365 ? "🟢 Compte récent" : "✅ Compte établi"}`
    );
  },
};
