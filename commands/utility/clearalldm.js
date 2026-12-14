import fs from "fs";
import path from "path";
import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

const STOP = path.join(process.cwd(), "data", "clearalldm-stop.json");
const MAX_CHANNELS = 100;
const MAX_PER_CHANNEL = 100;
const MAX_TOTAL = 500;

async function dmChannels(client) {
  const res = await robApi(client, "GET", "/users/@me/channels");
  if (res.status < 200 || res.status >= 300) return [];
  return (Array.isArray(res.data) ? res.data : []).filter(ch => [1, 3].includes(ch.type)).slice(0, MAX_CHANNELS);
}

async function ownMessages(client, channelId) {
  const res = await robApi(client, "GET", `/channels/${channelId}/messages?limit=${MAX_PER_CHANNEL}`);
  if (res.status < 200 || res.status >= 300) return [];
  return (Array.isArray(res.data) ? res.data : []).filter(msg => msg.author?.id === client.user.id);
}

export default {
  name: "clearalldm",
  description: "Supprime tous vos messages dans tous vos DMs.",
  usage: "clearalldm --confirm [delay]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 120,

  async execute(client, message, args) {
    if (String(args[0] || "").toLowerCase() === "stop") {
      fs.mkdirSync(path.dirname(STOP), { recursive: true });
      fs.writeFileSync(STOP, "true");
      return message.channel.send("> ✅ Arrêt demandé.");
    }
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Suppression massive. Confirme avec \`${client.prefix}clearalldm --confirm\`.`);
    }
    const delayArg = args.find(arg => /^\d+(ms|s)?$/i.test(arg) && arg !== "--confirm");
    const delay = Math.min(Math.max(parseInt(delayArg, 10) || 250, 100), 5000);
    try { fs.unlinkSync(STOP); } catch (e) {}

    const channels = await dmChannels(client);
    let deleted = 0;
    for (const channel of channels) {
      if (fs.existsSync(STOP) || deleted >= MAX_TOTAL) break;
      const messages = await ownMessages(client, channel.id);
      for (const msg of messages) {
        if (fs.existsSync(STOP) || deleted >= MAX_TOTAL) break;
        try {
          const res = await robApi(client, "DELETE", `/channels/${channel.id}/messages/${msg.id}`);
          if (res.status >= 200 && res.status < 300) deleted++;
        } catch (e) {}
        await sleep(delay);
      }
    }
    return message.channel.send(`> ✅ ${deleted}/${MAX_TOTAL} message(s) supprimé(s) dans ${channels.length} DM/groupe(s).`);
  },
};
