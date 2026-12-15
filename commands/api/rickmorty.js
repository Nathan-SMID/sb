import axios from "axios";

const BASE = "https://rickandmortyapi.com/api";

export default {
  name: "rickmorty",
  description: "Infos sur un personnage de Rick et Morty",
  aliases: ["rickandmorty", "rmcharacter"],
  usage: "rickmorty <nom>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const query = args.join(" ").trim() || "rick";

    try {
      const { data } = await axios.get(`${BASE}/character`, {
        timeout: 10000,
        params: { name: query },
        headers: { "User-Agent": "AzurSB/1.2" },
      });

      const list = (data.results || []).slice(0, 5);
      if (!list.length) return message.channel.send(`> ❌ Personnage **${query}** introuvable.`);

      const lines = list.map(c =>
        `> **${c.name}** — ${c.status} • ${c.species}${c.gender ? ` • ${c.gender}` : ""}\n` +
        `> Origine : ${c.origin?.name || "—"} • Lieu : ${c.location?.name || "—"}\n` +
        `> ${c.image}`
      );

      await message.channel.send(
        `> 🛸 **${data.info.count} résultat(s)** pour « ${query} »\n\n${lines.join("\n\n")}`.slice(0, 1900)
      );
    } catch (err) {
      await message.channel.send(
        `> ❌ Rien trouvé pour **${query}**${err.response?.status === 404 ? "" : ` (${err.code || err.message})`}.`
      );
    }
  },
};
