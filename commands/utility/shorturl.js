import axios from "axios";

export default {
  name: "shorturl",
  description: "Raccourcit une URL",
  aliases: ["shorten", "tinyurl"],
  usage: "shorturl <url>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const url = args[0];
    if (!url || !/^https?:\/\//i.test(url)) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}shorturl https://exemple.com\``);
    }

    try {
      const res = await axios.get("https://is.gd/create.php", {
        params: { format: "simple", url },
        timeout: 10000,
      });
      const short = String(res.data).trim();
      await message.channel.send(`> 🔗 **URL raccourcie**\n> ${short}`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de raccourcir : ${error.message}`);
    }
  },
};
