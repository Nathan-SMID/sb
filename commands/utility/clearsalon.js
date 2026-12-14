import { cleanId } from "../../utils/SelfKit.js";
import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const MAX = 100;

export default {
  name: "clearsalon",
  description: "Supprime tous vos messages dans un salon sur un serveur.",
  usage: "clearsalon <#salon|id> --confirm [delay]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    const channelId = message.mentions?.channels?.first()?.id || cleanId(args[0]);
    if (!channelId) return message.channel.send("> Usage: `clearsalon <#salon|id> --confirm [delay]`");
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Suppression massive. Confirme avec \`${client.prefix}clearsalon <#salon> --confirm\`.`);
    }
    const delayArg = args.find(arg => /^\d+(ms|s)?$/i.test(arg));
    const delay = Math.min(Math.max(parseInt(delayArg, 10) || 250, 100), 5000);
    const res = await robApi(client, "GET", `/channels/${channelId}/messages?limit=${MAX}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const messages = (Array.isArray(res.data) ? res.data : []).filter(msg => msg.author?.id === client.user.id);
    let deleted = 0;
    for (const msg of messages) {
      try {
        const out = await robApi(client, "DELETE", `/channels/${channelId}/messages/${msg.id}`);
        if (out.status >= 200 && out.status < 300) deleted++;
      } catch (e) {}
      await sleep(delay);
    }
    return message.channel.send(`> ✅ ${deleted}/${messages.length} message(s) supprimé(s) dans <#${channelId}>.`);
  },
};
