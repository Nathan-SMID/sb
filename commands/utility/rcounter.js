import { cleanId } from "../../utils/SelfKit.js";
import { parseDelay, startRCounter, stopRCounter } from "../../utils/ToolKit.js";

export default {
  name: "rcounter",
  description: "Compte à rebours dans un salon",
  usage: "rcounter <start>-<end> <channel_id> [delay] | rcounter stop <channel_id>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "stop") {
      const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]) || message.channel.id;
      stopRCounter(channelId);
      return message.channel.send(`> ✅ Compte à rebours arrêté dans <#${channelId}>.`);
    }
    const range = /^(-?\d+)-(-?\d+)$/.exec(args[0] || "");
    if (!range) return message.channel.send("> Usage: `rcounter <start>-<end> <channel_id> [delay] | rcounter stop <channel_id>`");
    const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]) || message.channel.id;
    const start = Number(range[1]);
    const end = Number(range[2]);
    const delay = parseDelay(args[2], 5000);
    startRCounter(client, channelId, start, end, delay);
    return message.channel.send(`> ✅ Compte à rebours ${start} → ${end} démarré dans <#${channelId}>.`);
  },
};
