import { loadTroll, saveTroll } from "../../utils/TrollKit.js";
import { cleanId } from "../../utils/SelfKit.js";

function longestWord(text) {
  const words = String(text || "").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return "hello";
  return words.reduce((a, b) => (b.length > a.length ? b : a), words[0]);
}

export default {
  name: "gifmode",
  description: "Active le GIF automatique basé sur le mot le plus long (salon ciblé)",
  usage: "gifmode on [channel_id] | gifmode off [channel_id] | gifmode status | gifmode test <mot>",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const data = loadTroll();
    if (!data.gifmode) data.gifmode = { enabled: false, channels: [] };
    const sub = String(args[0] || "status").toLowerCase();
    const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]) || message.channel.id;

    if (sub === "test") {
      const word = args.slice(1).join(" ").trim() || "hello";
      return message.channel.send(`> GIF: https://tenor.com/search/${encodeURIComponent(word)}-gifs`);
    }
    if (sub === "status") {
      return message.channel.send(
        `> GIF mode: ${data.gifmode.enabled ? "on" : "off"}\n> Salons: ${data.gifmode.channels.length ? data.gifmode.channels.map(id => `<#${id}>`).join(", ") : "aucun (tous si on)"}`
      );
    }
    if (sub === "on") {
      data.gifmode.enabled = true;
      if (channelId && !data.gifmode.channels.includes(channelId)) data.gifmode.channels.push(channelId);
      saveTroll(data);
      return message.channel.send(`> ✅ GIF mode on pour <#${channelId}>.`);
    }
    if (sub === "off") {
      if (args[1]) {
        data.gifmode.channels = (data.gifmode.channels || []).filter(id => id !== channelId);
      } else {
        data.gifmode.enabled = false;
      }
      saveTroll(data);
      return message.channel.send("> ✅ GIF mode off.");
    }
    return message.channel.send("> Usage: `gifmode on|off|status|test <mot>`");
  },

  longestWord,
};
