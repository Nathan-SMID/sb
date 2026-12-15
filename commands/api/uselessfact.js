import axios from "axios";

const ENDPOINTS = {
  random: "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en",
  today: "https://uselessfacts.jsph.pl/api/v2/facts/today?language=en",
};

export default {
  name: "uselessfact",
  description: "Une anecdote inutile aléatoire",
  aliases: ["uselessfacts", "factinutile"],
  usage: "uselessfact [today]",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const mode = (args[0] || "").toLowerCase() === "today" ? "today" : "random";

    try {
      const { data } = await axios.get(ENDPOINTS[mode], {
        timeout: 10000,
        headers: { "User-Agent": "AzurSB/1.2", Accept: "application/json" },
      });

      const fact = String(data.text || "").replace(/\s+/g, " ").trim();
      if (!fact) return message.channel.send("> ❌ Aucune anecdote reçue.");

      await message.channel.send(`> 💡 **Le saviez-vous ?**\n> ${fact.slice(0, 1500)}`);
    } catch (err) {
      await message.channel.send(`> ❌ Service indisponible (${err.code || err.message}).`);
    }
  },
};
