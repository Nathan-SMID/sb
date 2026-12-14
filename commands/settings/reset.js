import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), "data");
const FILES = [
  "self-config.json", "antibot.json", "antijoins.json", "autoaccept.json", "autobutton.json",
  "autocompteur.json", "autogw.json", "autoreact.json", "badges.json", "dmtriage.json",
  "activity-log.json", "guild-rotations.json", "status-rotations.json", "tag-rotation.json",
];

export default {
  name: "reset",
  description: "Réinitialise tous tes paramètres",
  usage: "reset [confirm]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    if (String(args[0] || "").toLowerCase() !== "confirm") {
      return message.channel.send(`> ⚠️ Réinitialisation de ${FILES.length} fichiers. Confirme avec \`${client.prefix}reset confirm\``);
    }
    let removed = 0;
    for (const name of FILES) {
      try { fs.unlinkSync(path.join(DIR, name)); removed++; } catch (e) {}
    }
    return message.channel.send(`> ✅ ${removed}/${FILES.length} fichier(s) réinitialisé(s).`);
  },
};
