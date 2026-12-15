import { createPoll, findPoll, listPolls, votePoll, closePoll, pollResults } from "../../utils/CommunityKit.js";

const NUMBERS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣"];

export default {
  name: "multipoll",
  description: "Crée un sondage à plusieurs choix et gère les votes",
  aliases: ["pollmulti", "sondage"],
  usage: "multipoll <question> | <choix1> | <choix2> ... | multipoll vote <id> <numéro> | close <id>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const sub = (args[0] || "").toLowerCase();

    if (sub === "list") {
      const items = listPolls(gid, 10);
      if (!items.length) return message.channel.send("> 📭 Aucun sondage.");
      const lines = items.map((p) => `> \`${p.id}\` ${p.closed ? "🔒" : "🟢"} ${p.question} — ${p.options.length} choix`);
      return message.channel.send(`> 📊 **Sondages**\n${lines.join("\n")}`);
    }

    if (sub === "vote") {
      const result = votePoll(gid, args[1], message.author.id, args[2]);
      if (result.error) return message.channel.send(`> ⚠️ ${result.error}.`);
      return message.channel.send(`> 🗳️ Vote enregistré pour le choix **${result.choice}**.`);
    }

    if (sub === "close" || sub === "end") {
      const item = closePoll(gid, args[1]);
      if (!item) return message.channel.send("> ⚠️ Sondage introuvable.");
      const { counts, total } = pollResults(item);
      const lines = item.options.map((o, i) => `> ${NUMBERS[i] || "•"} ${o} — **${counts[i]}** vote(s)`);
      return message.channel.send(`> 📊 **Résultats** — ${item.question} (${total} vote(s))\n${lines.join("\n")}`.slice(0, 1900));
    }

    if (sub === "show" || sub === "info") {
      const item = findPoll(gid, args[1]);
      if (!item) return message.channel.send("> ⚠️ Sondage introuvable.");
      return message.channel.send(
        `> 📊 **Sondage \`${item.id}\`** — ${item.question}\n` +
          item.options.map((o, i) => `> ${NUMBERS[i] || "•"} ${o}`).join("\n")
      );
    }

    const raw = args.join(" ").trim();
    const parts = raw.split("|").map((s) => s.trim()).filter(Boolean);
    if (parts.length < 3) {
      return message.channel.send(`> ℹ️ \`${client.prefix}multipoll Question | choix A | choix B\` (2 à 8 choix).`);
    }

    const question = parts.shift().slice(0, 300);
    const options = parts.slice(0, 8).map((o) => o.slice(0, 180));
    const lines = options.map((o, i) => `> ${NUMBERS[i] || "•"} ${o}`);
    const sent = await message.channel.send(
      `> 📊 **Sondage** — ${question}\n${lines.join("\n")}\n> Vote avec \`${client.prefix}multipoll vote <id> <numéro>\`.`
    );

    const poll = createPoll(gid, { question, options, channelId: message.channel.id, messageId: sent.id, authorId: message.author.id });
    for (let i = 0; i < options.length; i++) {
      try { await sent.react(NUMBERS[i]); } catch { /* emoji indisponible */ }
    }
    await message.channel.send(`> ✅ Sondage \`${poll.id}\` créé.`);
  },
};
