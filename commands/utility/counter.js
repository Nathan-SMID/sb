import { cleanId } from "../../utils/SelfKit.js";
import { parseDelay, startCounter, stopCounter } from "../../utils/ToolKit.js";

export default {
  name: "counter",
  description: "Compte de 1 à l'infini dans un salon",
  usage: "counter start <channel_id> [delai] | counter stop <channel_id>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]) || message.channel.id;
    if (sub === "stop") {
      stopCounter(channelId);
      return message.channel.send(`> ✅ Compteur arrêté dans <#${channelId}>.`);
    }
    if (sub !== "start") {
      return message.channel.send("> Usage: `counter start <channel_id> [delai] | counter stop <channel_id>`");
    }
    const delay = parseDelay(args[2], 5000);
    startCounter(client, channelId, delay);
    return message.channel.send(`> ✅ Compteur démarré dans <#${channelId}> (${delay}ms).`);
  },
};
