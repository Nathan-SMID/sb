import { addNote, countNotes } from "../../utils/NoteStore.js";
import { getText } from "../../utils/TextInput.js";

export default {
  name: "note",
  description: "Enregistre une note personnelle",
  aliases: ["noteadd", "memo"],
  usage: "note [#tag] <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let rest = [...args];
    let tag = "";

    if (rest[0]?.startsWith("#")) {
      tag = rest[0].slice(1).replace(/[^\w-]/g, "").slice(0, 20);
      rest = rest.slice(1);
    }

    const text = (await getText(message, rest)).trim();
    if (!text) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}note [#tag] contenu de la note\` (ou réponds à un message).`
      );
    }

    const note = addNote(message.author.id, text, tag);

    await message.channel.send(
      `> 📝 **Note #${note.id} enregistrée**${tag ? ` (tag \`${tag}\`)` : ""}\n` +
        `> ${note.text.slice(0, 400)}\n` +
        `> Total : ${countNotes(message.author.id)} note(s) • \`${client.prefix}notes\` pour consulter.`
    );
  },
};
