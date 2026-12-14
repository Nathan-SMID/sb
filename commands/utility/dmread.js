import { fetchMessages, resolveTarget } from "../../utils/ToolKit.js";

const MAX = 50;

export default {
  name: "dmread",
  description: "Affiche les messages autour d'un id sans ouvrir la conversation ni toucher au read state.",
  usage: "dmread <salon|user|lien> <id_message> [limite]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = resolveTarget(client, message, args[0]);
    const around = args[1];
    if (!target || !/^\d{15,20}$/.test(around || "")) {
      return message.channel.send("> Usage: `dmread <salon|user|lien> <id_message> [limite]`");
    }
    const limitArg = args.find(arg => /^\d+$/.test(arg) && arg !== around);
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 20, 1), MAX);
    const messages = await fetchMessages(client, target, { around, limit });
    if (!messages.length) return message.channel.send("> Aucun message autour de cet id.");
    const lines = messages.map(msg =>
      `> \`${msg.id}\` — <@${msg.author?.id}> — ${String(msg.content || "[contenu vide]").replace(/[\r\n]+/g, " ").slice(0, 180)}`
    );
    return message.channel.send(`> **Contexte — ${target}**\n${lines.join("\n")}`.slice(0, 1900));
  },
};
