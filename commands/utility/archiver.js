import { createArchive, listArchives, findArchive, deleteArchive, normalizeArchiveMessage } from "../../utils/ArchiveKit.js";

const fmt = (ts) => new Date(ts).toLocaleString("fr-FR");

export default {
  name: "archiver",
  description: "Archive les messages d'un salon dans un fichier local",
  aliases: ["archive", "archives"],
  usage: "archiver [save [nombre] | list | info <id> | delete <id>]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 8,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const sub = (args[0] || "").toLowerCase();

    if (sub === "save" || !sub) {
      const count = Math.min(Math.max(parseInt(args[1], 10) || 100, 1), 500);
      let fetched;
      try { fetched = await message.channel.messages.fetch({ limit: count }); }
      catch (err) { return message.channel.send(`> ❌ Lecture impossible (${err.message}).`); }

      const messages = [...(fetched?.values?.() || [])].map(normalizeArchiveMessage);
      const result = createArchive(
        { guildId: gid, channelId: message.channel.id, channelName: message.channel.name || "dm" },
        messages
      );
      return message.channel.send(`> 📦 Archive \`${result.id}\` créée — **${result.count}** message(s).`);
    }

    if (sub === "list") {
      const items = listArchives(gid).slice(0, 12);
      if (!items.length) return message.channel.send("> 📭 Aucune archive.");
      const lines = items.map((a) => `> \`${a.id}\` <#${a.channelId}> — ${a.count} message(s) • ${fmt(a.createdAt)}`);
      return message.channel.send(`> 📦 **Archives**\n${lines.join("\n")}`);
    }

    if (sub === "info" || sub === "show") {
      const item = findArchive(args[1]);
      if (!item) return message.channel.send("> ⚠️ Archive introuvable.");
      const first = item.messages?.[0];
      return message.channel.send(
        `> 📦 **Archive \`${item.id}\`**\n> Salon : <#${item.channelId}> • ${item.count} message(s)\n` +
          `> Créée : ${fmt(item.createdAt)}\n> Dernier message : ${first?.authorTag || "?"} — ${first?.content.slice(0, 100) || "*média*"}`
      );
    }

    if (sub === "delete" || sub === "del") {
      const ok = deleteArchive(args[1]);
      return message.channel.send(ok ? `> 🗑️ Archive \`${args[1]}\` supprimée.` : "> ⚠️ Archive introuvable.");
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
