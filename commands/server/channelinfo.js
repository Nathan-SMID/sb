import { resolveChannel } from "../../utils/ServerKit.js";

export default {
  name: "channelinfo",
  description: "Affiche des informations sur un salon",
  usage: "channelinfo [salon]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const channel = resolveChannel(client, message, args[0]);
    if (!channel) return message.channel.send("> Salon introuvable.");
    const lines = [
      `> **Salon:** ${channel.name || "inconnu"}`,
      `> ID: \`${channel.id}\``,
      `> Type: ${channel.type || "?"}`,
      `> Catégorie: ${channel.parent?.name || "aucune"}`,
      `> Position: ${channel.position ?? "?"}`,
      `> Créé: ${channel.createdAt?.toUTCString?.() || "?"}`,
    ];
    if (channel.topic) lines.push(`> Sujet: ${channel.topic}`);
    if (channel.nsfw !== undefined) lines.push(`> NSFW: ${channel.nsfw ? "oui" : "non"}`);
    if (channel.slowmode !== undefined) lines.push(`> Slowmode: ${channel.slowmode}s`);
    if (channel.userLimit !== undefined) lines.push(`> Limite vocale: ${channel.userLimit || "illimitée"}`);
    return message.channel.send(lines.join("\n"));
  },
};
