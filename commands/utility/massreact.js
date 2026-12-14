import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const MAX = 50;

function encodeEmoji(emoji) {
  const custom = /^<a?:\w+:(\d{15,20})>$/.exec(emoji);
  if (custom) return `${emoji.slice(1, 2) === "a" ? "a" : ""}:${custom[1]}`;
  return encodeURIComponent(emoji);
}

export default {
  name: "massreact",
  description: "Commande Massreact",
  usage: "massreact <emoji> [limite] [id_message] --confirm",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages", "AddReactions"],
  cooldown: 60,

  async execute(client, message, args) {
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Réactions massives. Confirme avec \`${client.prefix}massreact <emoji> --confirm\`.`);
    }
    const rest = args.filter(arg => arg !== "--confirm");
    const emoji = rest[0];
    if (!emoji) return message.channel.send("> Usage: `massreact <emoji> [limite] [id_message] --confirm`");
    const limitArg = rest.find(arg => /^\d+$/.test(arg));
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 20, 1), MAX);
    const around = rest.find(arg => /^\d{15,20}$/.test(arg) && arg !== limitArg);

    const query = around ? `around=${around}&limit=${limit}` : `limit=${limit}`;
    const res = await robApi(client, "GET", `/channels/${message.channel.id}/messages?${query}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const targets = (Array.isArray(res.data) ? res.data : []).filter(msg => msg.id).slice(0, limit);
    let added = 0;
    for (const target of targets) {
      try {
        const out = await robApi(client, "PUT", `/channels/${message.channel.id}/messages/${target.id}/reactions/${encodeEmoji(emoji)}/@me`);
        if (out.status >= 200 && out.status < 300) added++;
      } catch (e) {}
      await sleep(300);
    }
    return message.channel.send(`> ✅ ${added}/${targets.length} réaction(s) ajoutée(s).`);
  },
};
