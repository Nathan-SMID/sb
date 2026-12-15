import { resolveTarget } from "../../utils/UserInfo.js";

function spotifyOf(member) {
  if (!member?.presence?.activities) return null;
  return member.presence.activities.find(a => a.name === "Spotify" && a.type === "LISTENING") || null;
}

function progressBar(elapsed, total) {
  const width = 14;
  const ratio = total ? Math.min(Math.max(elapsed / total, 0), 1) : 0;
  const filled = Math.round(ratio * width);
  return "▬".repeat(filled) + "🔘" + "▬".repeat(Math.max(width - filled - 1, 0));
}

function clock(ms) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default {
  name: "spotify",
  description: "Montre ce qu'un membre écoute sur Spotify",
  aliases: ["nowplaying", "np"],
  usage: "spotify [@membre]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const { user, member } = resolveTarget(client, message, args.join(" ").trim());

    if (!member) return message.channel.send("> ❌ Membre introuvable dans le cache.");

    const activity = spotifyOf(member);

    if (!activity) {
      return message.channel.send(`> 🎧 **${member.displayName || user?.username}** n'écoute pas Spotify actuellement.`);
    }

    const started = activity.timestamps?.start ? new Date(activity.timestamps.start).getTime() : 0;
    const ends = activity.timestamps?.end ? new Date(activity.timestamps.end).getTime() : 0;
    const now = Date.now();
    const elapsed = started ? Math.max(now - started, 0) : 0;
    const total = started && ends ? ends - started : 0;

    await message.channel.send(
      `> 🎧 **${member.displayName}** écoute Spotify\n` +
        `> 🎵 **${activity.details || "Titre inconnu"}**\n` +
        `> 🎤 ${activity.state || "Artiste inconnu"}${activity.assets?.largeText ? ` • ${activity.assets.largeText}` : ""}\n` +
        (total
          ? `> ${progressBar(elapsed, total)} \`${clock(elapsed)} / ${clock(total)}\``
          : "> Durée inconnue")
    );
  },
};
