import { durationMs } from "../../utils/SelfKit.js";

export default {
  name: "timer",
  description: "Affiche un timestamp Discord relatif pour une durée donnée.",
  usage: "timer <durée> (ex: 10m, 2h, 1d)",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ").trim();
    const ms = durationMs(raw);
    if (!ms || ms <= 0) return message.channel.send("> Usage: `timer <durée>` — ex: `10m`, `2h`, `1d`");
    const unix = Math.floor((Date.now() + ms) / 1000);
    return message.channel.send(
      `> **${raw}** → <t:${unix}:R> · <t:${unix}:F>\n> \`${unix}\``
    );
  },
};
