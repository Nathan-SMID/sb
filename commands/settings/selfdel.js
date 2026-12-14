import { durationMs, loadStore, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "selfdel",
  description: "Configure le temps d'auto-suppression des messages",
  usage: "selfdel <temps> | selfdel off",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const data = loadStore("selfdel.json", { delay: 0 });
    const raw = args.join(" ").trim();
    if (raw.toLowerCase() === "off") {
      saveStore("selfdel.json", { delay: 0 });
      return message.channel.send("> ✅ Auto-suppression désactivée.");
    }
    const ms = durationMs(raw);
    if (!ms) return message.channel.send("> Usage: `selfdel 2min | selfdel 60s | selfdel off`");
    saveStore("selfdel.json", { delay: Math.max(Math.round(ms / 1000), 1) });
    return message.channel.send(`> ✅ Auto-suppression: ${Math.round(ms / 1000)}s`);
  },
};
