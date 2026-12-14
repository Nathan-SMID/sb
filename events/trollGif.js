import { loadTroll } from "../utils/TrollKit.js";

function longestWord(text) {
  const words = String(text || "").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return "hello";
  return words.reduce((a, b) => (b.length > a.length ? b : a), words[0]);
}

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    if (!message?.author?.id || message.author.id === client.user?.id) return;
    if (!message.content || message.content.startsWith(client.prefix || ".")) return;
    try {
      const data = loadTroll();
      const gif = data.gifmode;
      if (!gif?.enabled) return;
      if (Array.isArray(gif.channels) && gif.channels.length && !gif.channels.includes(message.channel.id)) return;
      const word = longestWord(message.content);
      if (!word) return;
      await message.channel.send(`https://tenor.com/search/${encodeURIComponent(word)}-gifs`).catch(() => {});
    } catch (e) {}
  },
};
