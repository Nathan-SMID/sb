import { searchAniList, stripHtml } from "./anime.js";

export default {
  name: "manga",
  description: "Recherche un manga via AniList",
  aliases: ["mangasearch", "anilistmanga"],
  usage: "manga <titre>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const query = args.join(" ").trim();
    if (!query) return message.channel.send(`> ❌ Usage : \`${client.prefix}manga berserk\``);

    try {
      const list = await searchAniList(query, "MANGA");
      if (!list.length) return message.channel.send(`> ❌ Aucun manga trouvé pour **${query}**.`);

      const item = list[0];
      const title = item.title.english || item.title.romaji;

      await message.channel.send(
        `> 📚 **${title}**${item.title.native ? ` (${item.title.native})` : ""}\n` +
          `> ⭐ ${item.averageScore ?? "?"}/100 • ${item.format || "—"} • ${item.status || "—"}\n` +
          `> 📅 ${item.startDate?.year || "—"}\n` +
          `> Genres : ${(item.genres || []).join(", ") || "—"}\n\n` +
          `> ${stripHtml(item.description).slice(0, 500)}\n> ${item.siteUrl}`
      );
    } catch (err) {
      await message.channel.send(`> ❌ Recherche impossible (${err.response?.status || err.code || err.message}).`);
    }
  },
};
