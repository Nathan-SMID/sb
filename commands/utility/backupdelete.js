import { listBackups, deleteBackup } from "../../utils/ArchiveKit.js";

export default {
  name: "backupdelete",
  description: "Supprime une sauvegarde locale",
  aliases: ["backupdel", "delbackup"],
  usage: "backupdelete <id | all>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    if (!args[0]) return message.channel.send(`> ℹ️ \`${client.prefix}backupdelete <id>\``);

    if (args[0] === "all") {
      const items = listBackups();
      let total = 0;
      for (const item of items) if (deleteBackup(item.id)) total++;
      return message.channel.send(`> 🧹 **${total}** sauvegarde(s) supprimée(s).`);
    }

    const ok = deleteBackup(args[0]);
    return message.channel.send(ok ? `> 🗑️ Sauvegarde \`${args[0]}\` supprimée.` : "> ⚠️ Sauvegarde introuvable.");
  },
};
