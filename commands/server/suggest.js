import { addSuggestion, listSuggestions, findSuggestion, voteSuggestion, removeSuggestion, clearSuggestions } from "../../utils/CommunityKit.js";

export default {
  name: "suggest",
  description: "Propose une idée et vote pour celles de la communauté",
  aliases: ["suggestions", "suggestion"],
  usage: "suggest [add | list | vote <id> | del <id> | clear] [texte]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const sub = (args[0] || "").toLowerCase();

    if (["add", "new", ""].includes(sub)) {
      const text = (sub ? args.slice(1) : args).join(" ").trim();
      if (!text) return message.channel.send(`> ℹ️ \`${client.prefix}suggest add <idée>\``);
      const item = addSuggestion(gid, { authorId: message.author.id, authorTag: message.author.tag, text: text.slice(0, 800) });
      return message.channel.send(`> 💡 Suggestion \`${item.id}\` enregistrée : ${item.text}`);
    }

    if (sub === "list") {
      const items = listSuggestions(gid, 12);
      if (!items.length) return message.channel.send("> 📭 Aucune suggestion.");
      const lines = items.map((s) => `> \`${s.id}\` **${s.authorTag}** — ${s.text.slice(0, 70)} • ${(s.votes || []).length} vote(s)`);
      return message.channel.send(`> 💡 **Suggestions** (${items.length})\n${lines.join("\n")}`.slice(0, 1900));
    }

    if (sub === "vote") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}suggest vote <id>\``);
      const result = voteSuggestion(gid, args[1], message.author.id);
      if (!result) return message.channel.send("> ⚠️ Suggestion introuvable.");
      return message.channel.send(`> 🗳️ Vote ${result.added ? "ajouté" : "retiré"} — **${result.count}** vote(s).`);
    }

    if (sub === "show" || sub === "info") {
      const item = findSuggestion(gid, args[1]);
      if (!item) return message.channel.send("> ⚠️ Suggestion introuvable.");
      return message.channel.send(
        `> 💡 **Suggestion \`${item.id}\`** — ${item.authorTag}\n> ${item.text}\n> 🗳️ ${(item.votes || []).length} vote(s)`
      );
    }

    if (sub === "del" || sub === "delete" || sub === "remove") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}suggest del <id>\``);
      const removed = removeSuggestion(gid, args[1]);
      return message.channel.send(removed ? `> 🗑️ ${removed} suggestion(s) supprimée(s).` : "> ⚠️ Suggestion introuvable.");
    }

    if (sub === "clear") {
      const total = clearSuggestions(gid);
      return message.channel.send(`> 🧹 **${total}** suggestion(s) effacée(s).`);
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
