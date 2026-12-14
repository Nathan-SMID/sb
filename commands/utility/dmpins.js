import { resolveTarget } from "../../utils/ToolKit.js";
import { robApi } from "../../utils/RobKit.js";

export default {
  name: "dmpins",
  description: "Liste les messages épinglés d'une conversation sans l'ouvrir.",
  usage: "dmpins <salon|user|lien>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = resolveTarget(client, message, args[0]);
    if (!target) return message.channel.send("> Usage: `dmpins <salon|user|lien>`");
    const res = await robApi(client, "GET", `/channels/${target}/pins`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const pins = Array.isArray(res.data) ? res.data : [];
    if (!pins.length) return message.channel.send("> Aucun message épinglé.");
    const lines = pins.slice(0, 50).map(msg =>
      `> \`${msg.id}\` — <@${msg.author?.id}> — ${String(msg.content || "[contenu vide]").replace(/[\r\n]+/g, " ").slice(0, 160)}`
    );
    return message.channel.send(`> **Épinglés (${pins.length})**\n${lines.join("\n")}`.slice(0, 1900));
  },
};
