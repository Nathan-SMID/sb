import axios from "axios";

export default {
  name: "image",
  description: "Rechercher et obtenir une nouvelle image à partir d'un mot-clé",
  usage: "image <mot-clé>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const q = args.join(" ").trim();
    if (!q) return message.channel.send("> Usage: `image <mot-clé>`");
    try {
      const { data } = await axios.get(`https://api.giphy.com/v1/gifs/search?api_key=dc6zaTOxFJmzC&limit=20&q=${encodeURIComponent(q)}`, { timeout: 8000 });
      const g = data?.data?.[Math.floor(Math.random() * (data.data?.length || 1))];
      const url = g?.images?.original?.url || g?.url;
      return message.channel.send(url || "> ❌ Aucune image.");
    } catch (e) {
      return message.channel.send("> ❌ Indisponible.");
    }
  },
};
