import { createBackup, listBackups, findBackup, deleteBackup } from "../../utils/ArchiveKit.js";

const fmt = (ts) => new Date(ts).toLocaleString("fr-FR");

export default {
  name: "backupcreate",
  description: "Crée une sauvegarde locale des fichiers de données",
  aliases: ["backupsave", "saveconfig"],
  usage: "backupcreate [label]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const label = args.join(" ").trim() || "manuel";
    const manifest = createBackup(label);
    await message.channel.send(
      `> 💾 Sauvegarde \`${manifest.id}\` créée — **${manifest.count}** fichier(s)\n` +
        `> ${manifest.files.map((f) => f.name).join(", ").slice(0, 500) || "aucun fichier"}`
    );
  },
};
