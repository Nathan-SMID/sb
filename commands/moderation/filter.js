import { getAutoConfig, matchContent } from "../../utils/AutoModKit.js";

export default {
  name: "filter",
  description: "Analyse et nettoie les récents messages selon le filtre configuré",
  aliases: ["wordfilter", "invitefilter", "linkfilter", "spamfilter", "runfilter"],
  usage: "filter [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 8,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getAutoConfig(message.guild.id);
    if (!cfg.enabled) {
      return message.channel.send(`> ⚙️ Filtre inactif — active-le avec \`${client.prefix}automod on\`.`);
    }

    const limit = Math.min(Math.max(parseInt(args[0], 10) || 50, 1), 100);
    let fetched;
    try {
      fetched = await message.channel.messages.fetch({ limit });
    } catch (err) {
      return message.channel.send(`> ❌ Lecture impossible (${err.message}).`);
    }

    const reasons = new Map();
    if (cfg.spam) {
      const counts = new Map();
      for (const m of fetched.values()) {
        const id = m.author?.id || "?";
        counts.set(id, (counts.get(id) || 0) + 1);
      }
      for (const [id, n] of counts) {
        if (n >= cfg.spam) reasons.set(id, `spam (${n} messages)`);
      }
    }

    const targets = [];
    for (const m of fetched.values()) {
      if (m.id === message.id) continue;
      const match = matchContent(m.content, cfg);
      if (match) targets.push({ message: m, reason: match });
      else if (reasons.has(m.author?.id)) targets.push({ message: m, reason: reasons.get(m.author.id) });
    }

    if (!targets.length) {
      return message.channel.send(`> ✅ **${fetched.size}** message(s) analysé(s), aucun ne correspond au filtre.`);
    }

    let deleted = 0;
    const detail = [];
    for (const { message: target, reason } of targets.slice(0, 30)) {
      try {
        await target.delete();
        deleted++;
      } catch {
        // permissions ou message déjà supprimé
      }
      if (detail.length < 8) {
        detail.push(`> • ${target.author?.username || "?"} — ${reason}`);
      }
    }

    await message.channel.send(
      `> 🧹 **${deleted}/${targets.length}** message(s) filtré(s) sur **${fetched.size}** analysé(s)\n` +
        detail.join("\n")
    );
  },
};
