import { loadTroll, saveTroll } from "../../utils/TrollKit.js";
import { durationMs } from "../../utils/SelfKit.js";

export default {
  name: "boude",
  description: "Le bot boude et refuse de répondre aux commandes",
  usage: "boude [durée] | boude stop",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const data = loadTroll();
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "stop") {
      data.boude = { enabled: false, until: 0 };
      saveTroll(data);
      return message.channel.send("> 😤 Boude terminé.");
    }
    const ms = args.length ? durationMs(args.join(" ")) : 0;
    const until = ms > 0 ? Date.now() + ms : 0;
    data.boude = { enabled: true, until };
    saveTroll(data);
    return message.channel.send(ms > 0 ? `> 😶 Je boude pendant ${args.join(" ")}.` : "> 😶 Je boude.");
  },
};
