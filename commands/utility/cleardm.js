import { cleanId } from "../../utils/SelfKit.js";
import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const MAX = 100;

async function dmWith(client, userId) {
  const res = await robApi(client, "POST", "/users/@me/channels", { recipient_id: userId });
  if (res.status >= 200 && res.status < 300 && res.data?.id) return res.data.id;
  const fallback = client.users?.cache?.get(userId)?.dmChannel?.id;
  return fallback || null;
}

async function ownMessages(client, channelId) {
  const res = await robApi(client, "GET", `/channels/${channelId}/messages?limit=${MAX}`);
  if (res.status < 200 || res.status >= 300) return [];
  return (Array.isArray(res.data) ? res.data : []).filter(msg => msg.author?.id === client.user.id);
}

export default {
  name: "cleardm",
  description: "Supprime tous vos messages envoyés dans les DM avec un utilisateur spécifique.",
  usage: "cleardm <user|id> --confirm [delay]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    const userId = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!userId) return message.channel.send("> Usage: `cleardm <user|id> --confirm [delay]`");
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Suppression massive. Confirme avec \`${client.prefix}cleardm <user> --confirm\`.`);
    }
    const delayArg = args.find(arg => /^\d+(ms|s)?$/i.test(arg));
    const delay = Math.min(Math.max(parseInt(delayArg, 10) || 250, 100), 5000);
    const channelId = await dmWith(client, userId);
    if (!channelId) return message.channel.send("> DM introuvable.");
    const messages = await ownMessages(client, channelId);
    let deleted = 0;
    for (const msg of messages) {
      try {
        const res = await robApi(client, "DELETE", `/channels/${channelId}/messages/${msg.id}`);
        if (res.status >= 200 && res.status < 300) deleted++;
      } catch (e) {}
      await sleep(delay);
    }
    return message.channel.send(`> ✅ ${deleted}/${messages.length} message(s) supprimé(s) avec <@${userId}>.`);
  },
};
