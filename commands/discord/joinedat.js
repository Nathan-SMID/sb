import { resolveTarget, fmtDate, humanDuration } from "../../utils/UserInfo.js";

export default {
  name: "joinedat",
  description: "Date d'arrivée précise d'un membre et ancienneté",
  aliases: ["joined", "arrivee"],
  usage: "joinedat [@membre|id]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const { user, member } = resolveTarget(client, message, args.join(" ").trim());
    const target = member || message.member;

    if (!target) return message.channel.send("> ❌ Membre introuvable dans le cache.");

    const joined = target.joinedAt || target.joinedTimestamp;
    if (!joined) {
      return message.channel.send(
        `> ⚠️ Date d'arrivée inconnue pour **${user?.username || target.user?.username || "ce membre"}** (cache incomplet).`
      );
    }

    const ms = joined instanceof Date ? joined.getTime() : Number(joined);
    const ordered = [...message.guild.members.cache.values()]
      .filter(m => m.joinedTimestamp)
      .sort((a, b) => b.joinedTimestamp - a.joinedTimestamp);
    const position = ordered.findIndex(m => m.id === target.id);

    await message.channel.send(
      `> 📥 **${target.user?.username || target.displayName}** a rejoint le ${fmtDate(ms)}\n` +
        `> Ancienneté : ${humanDuration(Date.now() - ms)}\n` +
        (position >= 0 ? `> ${position + 1}ᵉ arrivée la plus récente sur ${ordered.length} membre(s) suivis` : "")
    );
  },
};
