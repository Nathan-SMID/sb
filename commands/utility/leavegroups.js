import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const MAX = 100;

export default {
  name: "leavegroups",
  description: "Quitte tous tes groupes avec un message personnalisé (optionnel)",
  usage: "leavegroups [message] --confirm",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 120,

  async execute(client, message, args) {
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Départ de masse. Confirme avec \`${client.prefix}leavegroups --confirm\`.`);
    }
    const text = args.filter(arg => arg !== "--confirm").join(" ").trim().slice(0, 1000);
    const res = await robApi(client, "GET", "/users/@me/channels");
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const groups = (Array.isArray(res.data) ? res.data : []).filter(ch => ch.type === 3).slice(0, MAX);
    if (!groups.length) return message.channel.send("> Aucun groupe DM.");

    let left = 0;
    for (const group of groups) {
      if (text) {
        try {
          await robApi(client, "POST", `/channels/${group.id}/messages`, { content: text, tts: false });
        } catch (e) {}
        await sleep(400);
      }
      try {
        const out = await robApi(client, "DELETE", `/channels/${group.id}`);
        if (out.status >= 200 && out.status < 300) left++;
      } catch (e) {}
      await sleep(500);
    }
    return message.channel.send(`> ✅ ${left}/${groups.length} groupe(s) quitté(s).`);
  },
};
