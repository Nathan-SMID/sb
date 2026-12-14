import fs from "fs";
import path from "path";
import { resolveTarget, archiveDir } from "../../utils/ToolKit.js";

function parseLine(line) {
  try { return JSON.parse(line); } catch (e) { return null; }
}

function countDays(messages, days) {
  const floor = Date.now() - days * 86400000;
  return messages.filter(msg => new Date(msg.timestamp || 0).getTime() >= floor).length;
}

export default {
  name: "dmstats",
  description: "Statistiques hors ligne d'une archive produite par dmexport.",
  usage: "dmstats <salon|user|lien> [--days]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = resolveTarget(client, message, args[0]);
    if (!target) return message.channel.send("> Usage: `dmstats <salon|user|lien> [--days]`");
    const file = path.join(archiveDir(), `${target}.jsonl`);
    if (!fs.existsSync(file)) return message.channel.send("> Aucune archive pour cette conversation.");
    const messages = fs.readFileSync(file, "utf8").split(/\r?\n/).map(parseLine).filter(Boolean);
    if (!messages.length) return message.channel.send("> Archive vide.");

    const authors = new Map();
    let attachments = 0;
    let images = 0;
    for (const msg of messages) {
      const author = msg.author_id || msg.author || "inconnu";
      authors.set(author, (authors.get(author) || 0) + 1);
      for (const att of msg.attachments || []) {
        attachments++;
        if (/^image\//i.test(att.content_type || "") || /\.(png|jpe?g|gif|webp)$/i.test(att.name || "")) images++;
      }
    }
    const top = [...authors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([id, count]) => `> • <@${id}> — ${count}`).join("\n");
    const days = args.includes("--days") ? 7 : null;
    const recent = days ? `\n> 7 derniers jours : ${countDays(messages, days)}` : "";

    return message.channel.send([
      `> **Statistiques — ${target}**`,
      `> Messages : ${messages.length}`,
      `> Auteurs : ${authors.size}`,
      `> Pièces jointes : ${attachments} (images : ${images})`,
      `> Premiers messages :`,
      top,
      recent,
    ].filter(Boolean).join("\n").slice(0, 1900));
  },
};
