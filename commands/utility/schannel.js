import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "schannel",
  description: "Afficher les membres connectés dans un ou plusieurs canaux vocaux",
  usage: "schannel <ID> [ID2...]",
  category: "utility",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const ids = args.map(cleanId).filter(Boolean);
    if (!ids.length) return message.channel.send("> Usage: `schannel <ID> [ID2...]`");
    const lines = [];
    for (const id of ids.slice(0, 10)) {
      const ch = message.guild?.channels?.cache?.get(id) || await client.channels.fetch(id).catch(() => null);
      if (!ch || ch.type !== 2) { lines.push(`> ${id}: pas un vocal.`); continue; }
      const members = [...(ch.members?.values() || [])].map(m => `<@${m.id}>`);
      lines.push(`> **${ch.name}** (${members.length}) : ${members.join(", ") || "personne"}`);
    }
    return message.channel.send(lines.join("\n").slice(0, 1900));
  },
};
