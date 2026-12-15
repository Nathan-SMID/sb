const STYLES = [
  ["t", "Heure courte", "16:20"],
  ["T", "Heure longue", "16:20:30"],
  ["d", "Date courte", "20/04/2026"],
  ["D", "Date longue", "20 avril 2026"],
  ["f", "Date + heure courtes", "20 avril 2026 16:20"],
  ["F", "Date + heure longues", "lundi 20 avril 2026 16:20"],
  ["R", "Relatif", "dans 2 heures"],
];

// Accepte : epoch (s ou ms), YYYY-MM-DD[ HH:MM], DD/MM/YYYY[ HH:MM], +2h / -30m
export function parseDateInput(input, now = Date.now()) {
  const raw = String(input || "").trim();
  if (!raw) return null;

  const relative = raw.match(/^([+-])\s*(\d+)\s*(s|m|h|d|w)$/i);
  if (relative) {
    const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000 }[relative[3].toLowerCase()];
    const delta = Number(relative[2]) * mult;
    return relative[1] === "+" ? now + delta : now - delta;
  }

  if (/^\d{9,13}$/.test(raw)) {
    const n = Number(raw);
    return raw.length <= 10 ? n * 1000 : n;
  }

  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/);
  if (m) {
    return new Date(
      Number(m[1]), Number(m[2]) - 1, Number(m[3]),
      Number(m[4] || 0), Number(m[5] || 0), 0
    ).getTime();
  }

  m = raw.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})(?:\s+(\d{1,2}):(\d{2}))?$/);
  if (m) {
    let year = Number(m[3]);
    if (year < 100) year += 2000;
    return new Date(
      year, Number(m[2]) - 1, Number(m[1]),
      Number(m[4] || 0), Number(m[5] || 0), 0
    ).getTime();
  }

  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

export default {
  name: "tsgen",
  description: "Génère un timestamp Discord <t:...> dans tous les styles",
  aliases: ["discordtime", "timestampgen"],
  usage: "tsgen <date|epoch|+2h>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const input = args.join(" ").trim();
    if (!input) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}tsgen 25/12/2026 18:00\` ou \`${client.prefix}tsgen +3d\``
      );
    }

    const ms = parseDateInput(input);
    if (ms === null || !Number.isFinite(ms)) {
      return message.channel.send("> ❌ Date non reconnue. Exemples : `2026-12-25`, `25/12/2026 18:00`, `+3d`, `1766700000`.");
    }

    const seconds = Math.floor(ms / 1000);
    const lines = [`> 🕒 **${new Date(ms).toLocaleString("fr-FR")}** — epoch \`${seconds}\``, ""];

    for (const [style, label] of STYLES) {
      lines.push(`> \`<t:${seconds}:${style}>\` → ${label} : <t:${seconds}:${style}>`);
    }

    lines.push("", "> Copie celui qui t'intéresse, Discord l'affichera selon le fuseau du lecteur.");
    await message.channel.send(lines.join("\n").slice(0, 1900));
  },
};
