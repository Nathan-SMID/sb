import { addJournal, listJournal, searchJournal, removeJournal } from "../../utils/TrackerKit.js";

const fmt = (ts) => new Date(ts).toLocaleString("fr-FR");

export default {
  name: "journal",
  description: "Carnet de notes personnel ou serveur",
  aliases: ["diary", "notes"],
  usage: "journal [add <texte> | list | search <mot> | remove <id>]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const sub = (args[0] || "").toLowerCase();

    if (sub === "add" || sub === "new") {
      const text = args.slice(1).join(" ").trim();
      if (!text) return message.channel.send(`> ℹ️ \`${client.prefix}journal add <texte>\``);
      const item = addJournal(gid, message.author.id, message.author.tag, text);
      return message.channel.send(`> 📖 Note \`${item.id}\` enregistrée.`);
    }

    if (sub === "search" || sub === "find") {
      const query = args.slice(1).join(" ").trim();
      if (!query) return message.channel.send(`> ℹ️ \`${client.prefix}journal search <mot>\``);
      const items = searchJournal(gid, query, 10);
      if (!items.length) return message.channel.send("> 🔍 Aucune note correspondante.");
      const lines = items.map((j) => `> \`${j.id}\` **${j.tag}** • ${fmt(j.at)} — ${j.text.slice(0, 90)}`);
      return message.channel.send(`> 🔍 **Résultats**\n${lines.join("\n")}`.slice(0, 1900));
    }

    if (sub === "remove" || sub === "del") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}journal remove <id>\``);
      const removed = removeJournal(gid, args[1]);
      return message.channel.send(removed ? `> 🗑️ ${removed} note(s) supprimée(s).` : "> ⚠️ Note introuvable.");
    }

    const items = listJournal(gid, 10);
    if (!items.length) return message.channel.send("> 📖 Journal vide. Ajoute une note avec `add`.");
    const lines = items.map((j) => `> \`${j.id}\` **${j.tag}** • ${fmt(j.at)} — ${j.text.slice(0, 90)}`);
    return message.channel.send(`> 📖 **Journal** (${items.length})\n${lines.join("\n")}`.slice(0, 1900));
  },
};
