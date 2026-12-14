import { saveStore } from "../../utils/SelfKit.js";

const PLATFORMS = ["pc", "web", "tel", "vr", "xbox", "playstation"];

export default {
  name: "setplatform",
  description: "Change la plateforme du selfbot (pc/web/tel/vr/xbox/playstation)",
  usage: "setplatform <pc|web|tel|vr|xbox|playstation>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const platform = String(args[0] || "").toLowerCase();
    if (!PLATFORMS.includes(platform)) return message.channel.send(`> Plateformes: ${PLATFORMS.join(", ")}`);
    saveStore("platform.json", { platform, platforms: [platform] });
    return message.channel.send(`> ✅ Plateforme: \`${platform}\``);
  },
};
