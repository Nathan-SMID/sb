import { cleanId, loadAutobump, restartAutobump, saveAutobump } from "../../utils/ServerKit.js";

export default {
  name: "autobump",
  description: "Configure l'autobump pour un salon",
  usage: "autobump <on/off/list> [channel_id] [bot]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadAutobump();

    if (sub === "list" || !sub) {
      if (!data.entries.length) return message.channel.send("> Aucun autobump configuré.");
      return message.channel.send(data.entries.map(entry => `> ${entry.enabled ? "▶" : "•"} <#${entry.channelId}> — \`${entry.bot || "!bump"}\` — ${entry.cooldown || 720}s`).join("\n"));
    }

    if (sub === "off") {
      const channelId = cleanId(args[1]) || message.channel.id;
      data.entries = data.entries.filter(entry => entry.channelId !== channelId);
      saveAutobump(data);
      restartAutobump(client, channelId);
      return message.channel.send(`> ✅ Autobump désactivé pour <#${channelId}>.`);
    }

    if (sub !== "on") return message.channel.send(`> Usage: \`${client.prefix}autobump <on/off/list> [channel_id] [bot]\``);
    const channelId = cleanId(args[1]) || message.channel.id;
    const bot = args.slice(2).join(" ").trim() || "!bump";
    if (!client.channels.cache.has(channelId)) return message.channel.send("> Salon introuvable en cache.");
    const existing = data.entries.find(entry => entry.channelId === channelId);
    if (existing) Object.assign(existing, { enabled: true, bot, cooldown: 720 });
    else data.entries.push({ channelId, bot, cooldown: 720, enabled: true });
    data.entries = data.entries.slice(0, 50);
    saveAutobump(data);
    restartAutobump(client, channelId);
    return message.channel.send(`> ✅ Autobump activé pour <#${channelId}> — \`${bot}\``);
  },
};
