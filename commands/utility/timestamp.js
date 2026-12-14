import { durationMs } from "../../utils/SelfKit.js";

export default {
  name: "timestamp",
  description: "Génère un timestamp Discord selon type et date/heure ou durée relative",
  usage: "timestamp <durée|date> [type] (type: t|T|d|D|f|F|R)",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const type = ["t","T","d","D","f","F","R"].includes(args[args.length - 1]) ? args.pop() : "f";
    const raw = args.join(" ").trim();
    if (!raw) return message.channel.send("> Usage: `timestamp <durée ou date> [t|T|d|D|f|F|R]` — ex: `timestamp 10m R`");
    let ms = durationMs(raw);
    let unix;
    if (ms > 0) unix = Math.floor((Date.now() + ms) / 1000);
    else {
      const d = new Date(raw);
      if (isNaN(d.getTime())) return message.channel.send("> Date/durée invalide.");
      unix = Math.floor(d.getTime() / 1000);
    }
    return message.channel.send(`> <t:${unix}:${type}> · \`<t:${unix}:${type}>\``);
  },
};
