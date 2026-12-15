import { listNotes } from "../../utils/NoteStore.js";

const PAGE_SIZE = 8;

export default {
  name: "notes",
  description: "Liste tes notes personnelles",
  aliases: ["mylist", "mesnotes"],
  usage: "notes [page|#tag]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const first = (args[0] || "").trim();
    let notes = listNotes(message.author.id);

    if (first.startsWith("#")) {
      const tag = first.slice(1).toLowerCase();
      notes = notes.filter(n => (n.tag || "").toLowerCase() === tag);
    }

    if (!notes.length) {
      return message.channel.send(
        `> 📭 Aucune note${first.startsWith("#") ? ` avec le tag \`${first.slice(1)}\`` : ""}. \`${client.prefix}note <texte>\` pour en créer une.`
      );
    }

    const page = first.startsWith("#") ? 1 : Math.max(parseInt(first, 10) || 1, 1);
    const pages = Math.ceil(notes.length / PAGE_SIZE);
    const current = Math.min(page, pages);
    const slice = notes.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

    const lines = slice.map(n =>
      `> **#${n.id}**${n.tag ? ` [${n.tag}]` : ""} — ${n.text.replace(/\s+/g, " ").slice(0, 90)}`
    );

    await message.channel.send(
      `> 🗒️ **Notes** — page ${current}/${pages} (${notes.length})\n${lines.join("\n")}` +
        (pages > 1 ? `\n> \`${client.prefix}notes ${current + 1}\`` : "")
    );
  },
};
