import axios from "axios";

const QUERY = `
query ($search: String) {
  Page(perPage: 5) {
    media(search: $search, type: ANIME, sort: SEARCH_MATCH) {
      id
      isAdult
      title { romaji english native }
      description(asHtml: false)
      episodes
      format
      chapters
      volumes
      status
      averageScore
      genres
      startDate { year month day }
      studios(isMain: true) { nodes { name } }
      siteUrl
    }
  }
}`;

export function stripHtml(text) {
  return String(text || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export async function searchAniList(search, type) {
  const query = QUERY.replace("type: ANIME", `type: ${type}`);
  const { data } = await axios.post(
    "https://graphql.anilist.co",
    { query, variables: { search } },
    { timeout: 15000, headers: { "Content-Type": "application/json", Accept: "application/json" } }
  );
  return (data?.data?.Page?.media || []).filter(m => !m.isAdult);
}

export default {
  name: "anime",
  description: "Recherche un anime via AniList",
  aliases: ["animesearch", "anilist"],
  usage: "anime <titre>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const query = args.join(" ").trim();
    if (!query) return message.channel.send(`> ❌ Usage : \`${client.prefix}anime frieren\``);

    try {
      const list = await searchAniList(query, "ANIME");
      if (!list.length) return message.channel.send(`> ❌ Aucun anime trouvé pour **${query}**.`);

      const item = list[0];
      const title = item.title.english || item.title.romaji;
      const date = item.startDate?.year
        ? [item.startDate.day, item.startDate.month, item.startDate.year].filter(Boolean).join("/")
        : "—";

      await message.channel.send(
        `> 📺 **${title}**${item.title.native ? ` (${item.title.native})` : ""}\n` +
          `> ⭐ ${item.averageScore ?? "?"}/100 • ${item.episodes ?? "?"} épisode(s) • ${item.status || "—"}\n` +
          `> 📅 ${date} • Studio : ${item.studios?.nodes?.map(s => s.name).join(", ") || "—"}\n` +
          `> Genres : ${(item.genres || []).join(", ") || "—"}\n\n` +
          `> ${stripHtml(item.description).slice(0, 500)}\n> ${item.siteUrl}`
      );
    } catch (err) {
      await message.channel.send(`> ❌ Recherche impossible (${err.response?.status || err.code || err.message}).`);
    }
  },
};
