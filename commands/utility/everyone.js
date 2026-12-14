import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const MAX_MEMBERS = 1000;
const CHUNK = 90;

function chunks(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export default {
  name: "everyone",
  description: "Mention tous les membres du serveur",
  usage: "everyone [message] --confirm",
  category: "utility",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 120,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Mention massive. Confirme avec \`${client.prefix}everyone --confirm\`.`);
    }
    const text = args.filter(arg => arg !== "--confirm").join(" ").trim().slice(0, 1000);
    const res = await robApi(client, "GET", `/guilds/${message.guild.id}/members?limit=${MAX_MEMBERS}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const ids = (Array.isArray(res.data) ? res.data : [])
      .map(member => member.user?.id)
      .filter(id => id && id !== client.user.id)
      .slice(0, MAX_MEMBERS);
    if (!ids.length) return message.channel.send("> Aucun membre à mentionner.");

    const groups = chunks(ids, CHUNK);
    let sent = 0;
    for (const group of groups) {
      const content = group.map(id => `<@${id}>`).join(" ") + (text ? ` ${text}` : "");
      try {
        const out = await robApi(client, "POST", `/channels/${message.channel.id}/messages`, { content: content.slice(0, 2000), tts: false });
        if (out.status >= 200 && out.status < 300) sent++;
      } catch (e) {}
      await sleep(1200);
    }
    return message.channel.send(`> ✅ ${sent}/${groups.length} message(s) envoyé(s) pour ${ids.length} membre(s).`);
  },
};
