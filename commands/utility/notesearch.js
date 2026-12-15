import { searchNotes } from "../../utils/NoteStore.js";

export default {
  name: "notesearch",
  description: "Cherche dans tes notes",
  aliases: ["findnote", "notefind"],
  usage: "notesearch <texte>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const query = args.join(" ").trim();
    if (!query) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}notesearch mot-clé\` (ou \`#tag\`).`);
    }

    const clean = query.startsWith("#") ? query.slice(1) : query;
    const found = searchNotes(message.author.id, clean);

    if (!found.length) {
      return message.channel.send(`> 🔍 Aucune note ne correspond à **${query}**.`);
    }

    const lines = found.slice(0, 12).map(n =>
      `> **#${n.id}**${n.tag ? ` [${n.tag}]` : ""} — ${n.text.replace(/\s+/g, " ").slice(0, 110)}`
    );

    await message.channel.send(
      `> 🔍 **${found.length} note(s)** pour « ${query} »\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
