import axios from "axios";

export default {
  name: "hackernews",
  description: "Top articles Hacker News",
  aliases: ["ycombinator", "hnfeed"],
  usage: "hackernews [nombre=5]",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const count = Math.min(Math.max(parseInt(args[0], 10) || 5, 1), 10);

    try {
      const { data: ids } = await axios.get("https://hacker-news.firebaseio.com/v0/topstories.json", {
        timeout: 10000,
      });

      const picked = ids.slice(0, count);
      const items = await Promise.all(
        picked.map(id =>
          axios
            .get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { timeout: 10000 })
            .then(r => r.data)
            .catch(() => null)
        )
      );

      const lines = items.filter(Boolean).map((item, i) =>
        `> **${i + 1}.** [${item.title}](${item.url || `https://news.ycombinator.com/item?id=${item.id}`})\n` +
        `> ⬆️ ${item.score} • 💬 ${item.descendants ?? 0} • par ${item.by}`
      );

      if (!lines.length) return message.channel.send("> ❌ Aucun article récupéré.");

      await message.channel.send(`> 📰 **Hacker News — top ${lines.length}**\n\n${lines.join("\n")}`.slice(0, 1900));
    } catch (err) {
      await message.channel.send(`> ❌ API Hacker News indisponible (${err.code || err.message}).`);
    }
  },
};
