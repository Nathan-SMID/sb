import { snapList } from "./serversnap.js";

export default {
  name: "snapinfo",
  description: "Détaille une photographie serveur",
  aliases: ["snapdetails", "snapshotinfo"],
  usage: "snapinfo <id | index>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Commande utilisable uniquement dans un serveur.");
    if (!args[0]) return message.channel.send(`> ℹ️ Usage : \`${client.prefix}snapinfo <id | numéro>\``);

    const snaps = snapList(message.guild.id);
    if (!snaps.length) return message.channel.send("> 📭 Aucune photographie enregistrée.");

    const key = args[0].replace(/[<@!>]/g, "");
    const asIndex = parseInt(key, 10);
    const snap = snaps.find(s => s.id === key) || (asIndex > 0 ? snaps[asIndex - 1] : null);

    if (!snap) return message.channel.send("> ⚠️ Photographie introuvable.");

    const d = snap.data || { roles: [], channels: [], emojis: [] };
    const cats = d.channels.filter(c => c.type === "GUILD_CATEGORY");
    const texts = d.channels.filter(c => c.type === "GUILD_TEXT");
    const voices = d.channels.filter(c => c.type === "GUILD_VOICE");
    const others = d.channels.length - cats.length - texts.length - voices.length;

    const roleLines = d.roles.slice(0, 12).map(r => `> • ${r.name} (${r.color}) — ${r.position}`);

    await message.channel.send(
      `> 📸 **${snap.label}** • \`${snap.id}\`\n` +
        `> Date : ${new Date(snap.date).toLocaleString("fr-FR")}\n` +
        `> Serveur : ${snap.data.guild.name} (\`${snap.data.guild.id}\`)\n` +
        `> Salons : ${texts.length} texte • ${voices.length} vocal • ${cats.length} catégories • ${others} autre(s)\n` +
        `> Rôles : ${d.roles.length} • Emojis : ${d.emojis.length}\n` +
        `> **Rôles principaux :**\n${roleLines.join("\n")}`.slice(0, 1900)
    );
  },
};
