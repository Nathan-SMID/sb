import { robApi } from "../../utils/RobKit.js";

const MAX = 100;

export default {
  name: "mention",
  description: "Affiche les mentions",
  usage: "mention [limite] [id_message]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const limitArg = args.find(arg => /^\d+$/.test(arg));
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 50, 1), MAX);
    const around = args.find(arg => /^\d{15,20}$/.test(arg));
    const query = around ? `around=${around}&limit=${limit}` : `limit=${limit}`;
    const res = await robApi(client, "GET", `/channels/${message.channel.id}/messages?${query}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const messages = Array.isArray(res.data) ? res.data : [];
    const ids = new Set();
    for (const entry of messages) {
      for (const id of entry.mentions?.map(user => user.id) || []) ids.add(id);
      const matches = String(entry.content || "").match(/<@!?(\d{15,20})>/g) || [];
      for (const match of matches) ids.add(match.replace(/<@!?|>/g, ""));
    }
    const list = [...ids].slice(0, MAX);
    return message.channel.send(list.length
      ? `> **Mentions (${list.length})**\n> ${list.map(id => `<@${id}>`).join(" ")}`
      : "> Aucune mention trouvée.");
  },
};
