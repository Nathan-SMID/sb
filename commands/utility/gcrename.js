import { cleanId } from "../../utils/SelfKit.js";
import { parseDelay, startGcRename, stopGcRename } from "../../utils/ToolKit.js";

export default {
  name: "gcrename",
  description: "Renomme un groupe DM en boucle continue avec compteur",
  usage: "gcrename start <channel_id> <nom> | gcrename stop <channel_id>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]) || message.channel.id;
    if (sub === "stop") {
      stopGcRename(channelId);
      return message.channel.send(`> ✅ Renommage arrêté dans <#${channelId}>.`);
    }
    if (sub !== "start") {
      return message.channel.send("> Usage: `gcrename start <channel_id> <nom> | gcrename stop <channel_id>`");
    }
    const name = args.slice(2).join(" ").trim().slice(0, 80);
    if (!name) return message.channel.send("> Nom manquant.");
    const delayArg = args.find(arg => /^\d+(ms|s)?$/i.test(arg));
    const delay = parseDelay(delayArg, 10000);
    startGcRename(client, channelId, name, delay);
    return message.channel.send(`> ✅ Renommage démarré dans <#${channelId}> (${delay}ms).`);
  },
};
