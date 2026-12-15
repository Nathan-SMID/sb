import { listBackups, findBackup, deleteBackup } from "../../utils/ArchiveKit.js";

const fmt = (ts) => new Date(ts).toLocaleString("fr-FR");

export default {
  name: "backupinfo",
  description: "Consulte ou supprime les sauvegardes locales",
  aliases: ["backuplist", "backups"],
  usage: "backupinfo [list | show <id> | delete <id>]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();

    if (sub === "delete" || sub === "del") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}backupinfo delete <id>\``);
      const ok = deleteBackup(args[1]);
      return message.channel.send(ok ? `> 🗑️ Sauvegarde \`${args[1]}\` supprimée.` : "> ⚠️ Sauvegarde introuvable.");
    }

    if (sub === "show" || sub === "info") {
      const item = findBackup(args[1]);
      if (!item) return message.channel.send("> ⚠️ Sauvegarde introuvable.");
      const lines = item.files.slice(0, 15).map((f) => `> • \`${f.name}\` — ${f.size} o • ${f.sha256.slice(0, 12)}…`);
      return message.channel.send(
        `> 💾 **Sauvegarde \`${item.id}\`** — ${item.label}\n> ${fmt(item.createdAt)} • ${item.count} fichier(s)\n${lines.join("\n")}`.slice(0, 1900)
      );
    }

    const items = listBackups().slice(0, 12);
    if (!items.length) return message.channel.send("> 📭 Aucune sauvegarde.");
    const lines = items.map((b) => `> \`${b.id}\` ${b.label} — ${b.count} fichier(s) • ${fmt(b.createdAt)}`);
    return message.channel.send(`> 💾 **Sauvegardes**\n${lines.join("\n")}`);
  },
};
