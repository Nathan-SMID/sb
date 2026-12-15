import { resolveTarget, fmtDate, humanDuration, bestRole } from "../../utils/UserInfo.js";

const STATUS_ICONS = {
  online: "🟢", idle: "🌙", dnd: "⛔", offline: "⚫", invisible: "⚫",
};

export default {
  name: "profilecard",
  description: "Carte de profil complète d'un membre",
  aliases: ["usercard", "carteuser"],
  usage: "profilecard [@membre|id|pseudo]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const { user, member } = resolveTarget(client, message, args.join(" ").trim());

    if (!user) return message.channel.send(`> ❌ Membre introuvable. Utilise une mention, un ID ou un pseudo.`);

    const created = user.createdAt?.getTime?.() ?? user.createdTimestamp;
    const status = member?.presence?.status || "offline";
    const role = bestRole(member);
    const activity = member?.presence?.activities?.find(a => a.type !== "CUSTOM_STATUS");

    const lines = [
      `> 👤 **${user.username ?? user.tag}** ${member?.nickname ? `(${member.nickname})` : ""}`,
      `> 🆔 \`${user.id}\` • ${STATUS_ICONS[status] || "⚫"} ${status}`,
      `> 📅 Compte créé : ${fmtDate(created)}`,
      `> ⏱️ Âge du compte : ${humanDuration(Date.now() - created)}`,
    ];

    if (member?.joinedAt) {
      lines.push(`> 📥 A rejoint : ${fmtDate(member.joinedAt.getTime())} (${humanDuration(Date.now() - member.joinedAt.getTime())})`);
      lines.push(`> 🎭 Rôles : ${member.roles?.cache?.size ? member.roles.cache.size - 1 : 0}${role ? ` • principal : ${role.name}` : ""}`);
    }

    if (activity) {
      lines.push(`> 🎮 Activité : ${activity.name}${activity.details ? ` — ${activity.details}` : ""}`);
    }

    const avatar = user.displayAvatarURL?.({ size: 256, dynamic: true });
    if (avatar) lines.push(`> 🖼️ ${avatar}`);

    await message.channel.send(lines.join("\n").slice(0, 1900));
  },
};
