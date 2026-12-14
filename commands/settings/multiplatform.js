import { loadStore, saveStore } from "../../utils/SelfKit.js";

const PLATFORMS = ["pc", "web", "tel", "vr", "xbox", "playstation"];

export default {
  name: "multiplatform",
  description: "Active plusieurs plateformes Discord en simultané",
  usage: "multiplatform all | multiplatform <plateformes...> | multiplatform stop | multiplatform list",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const data = loadStore("platform.json", { platform: "pc", platforms: ["pc"] });
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "list" || !sub) return message.channel.send(`> Plateformes actives: ${data.platforms.join(", ")}`);
    if (sub === "stop") {
      saveStore("platform.json", { platform: "pc", platforms: ["pc"] });
      return message.channel.send("> ✅ Plateformes réinitialisées à `pc`.");
    }
    const list = sub === "all" ? PLATFORMS : args.map(value => value.toLowerCase()).filter(value => PLATFORMS.includes(value));
    if (!list.length) return message.channel.send(`> Plateformes: ${PLATFORMS.join(", ")}`);
    saveStore("platform.json", { platform: list[0], platforms: [...new Set(list)].slice(0, 6) });
    return message.channel.send(`> ✅ Plateformes: ${list.join(", ")}`);
  },
};
