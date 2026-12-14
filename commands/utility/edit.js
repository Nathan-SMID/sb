import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const MAX = 20;

export default {
  name: "edit",
  description: "Modifie un certain nombre de vos messages précédents dans le canal actuel",
  usage: "edit <nouveau texte> [limite] --confirm",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 30,

  async execute(client, message, args) {
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Modification multiple. Confirme avec \`${client.prefix}edit <texte> --confirm\`.`);
    }
    const words = args.filter(arg => arg !== "--confirm");
    const limitArg = words.find(arg => /^\d+$/.test(arg));
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 5, 1), MAX);
    const text = words.filter(arg => arg !== limitArg).join(" ").trim().slice(0, 2000);
    if (!text) return message.channel.send("> Usage: `edit <nouveau texte> [limite] --confirm`");

    const res = await robApi(client, "GET", `/channels/${message.channel.id}/messages?limit=${MAX}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const targets = (Array.isArray(res.data) ? res.data : [])
      .filter(msg => msg.author?.id === client.user.id)
      .slice(0, limit);
    let edited = 0;
    for (const msg of targets) {
      try {
        const out = await robApi(client, "PATCH", `/channels/${message.channel.id}/messages/${msg.id}`, { content: text });
        if (out.status >= 200 && out.status < 300) edited++;
      } catch (e) {}
      await sleep(300);
    }
    return message.channel.send(`> ✅ ${edited}/${targets.length} message(s) modifié(s).`);
  },
};
