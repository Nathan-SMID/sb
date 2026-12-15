import { deleteNote, getNote, countNotes, clearNotes } from "../../utils/NoteStore.js";

export default {
  name: "notedel",
  description: "Supprime une de tes notes",
  aliases: ["noteremove", "notesuppr"],
  usage: "notedel <id|all> [confirm]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const arg = (args[0] || "").toLowerCase();
    const confirmed = args.slice(1).some(a => ["confirm", "oui", "yes"].includes(a.toLowerCase()));

    if (!arg) return message.channel.send(`> ❌ Usage : \`${client.prefix}notedel <id>\` ou \`notedel all confirm\`.`);

    if (arg === "all") {
      const total = countNotes(message.author.id);
      if (!total) return message.channel.send("> 📭 Aucune note à supprimer.");
      if (!confirmed) {
        return message.channel.send(
          `> ⚠️ Suppression de tes **${total}** note(s). Confirme avec \`${client.prefix}notedel all confirm\`.`
        );
      }
      const removed = clearNotes(message.author.id);
      return message.channel.send(`> 🗑️ **${removed}** note(s) supprimée(s).`);
    }

    const id = parseInt(arg, 10);
    if (isNaN(id)) return message.channel.send("> ❌ ID invalide.");

    const note = getNote(message.author.id, id);
    if (!note) return message.channel.send(`> ❌ Note **#${id}** introuvable.`);

    deleteNote(message.author.id, id);
    await message.channel.send(`> 🗑️ Note **#${id}** supprimée. Il reste ${countNotes(message.author.id)} note(s).`);
  },
};
