import { snapList } from "./serversnap.js";

export default {
  name: "snaplist",
  description: "Liste les photographies serveur enregistrées",
  aliases: ["serverbackups", "serversnaps"],
  usage: "snaplist",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ⚠️ Commande utilisable uniquement dans un serveur.");

    const snaps = snapList(message.guild.id);
    if (!snaps.length) {
      return message.channel.send(`> 📭 Aucune photographie. Crée-en une avec \`${client.prefix}serversnap\`.`);
    }

    const lines = snaps.map((s, i) => {
      const d = new Date(s.date).toLocaleString("fr-FR");
      return `> **${i + 1}.** \`${s.id}\` — **${s.label}** • ${d} • ${s.counts.roles} rôles / ${s.counts.channels} salons`;
    });

    await message.channel.send(
      `> 📸 **Photographies de ${message.guild.name}** (${snaps.length})\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
