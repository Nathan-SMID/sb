import axios from "axios";

export default {
  name: "expandurl",
  description: "Déplie une URL raccourcie",
  aliases: ["unshorten", "expand"],
  usage: "expandurl <url>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const url = args[0];
    if (!url || !/^https?:\/\//i.test(url)) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}expandurl https://is.gd/xxxx\``);
    }

    try {
      const res = await axios.get(url, { timeout: 10000, maxRedirects: 5 });
      const finalUrl = res.request?.res?.responseUrl || res.request?._redirectable?._currentUrl || url;
      await message.channel.send(
        `> 🔍 **URL dépliée**\n> ${finalUrl}\n` +
          (finalUrl !== url ? `> (originale : ${url})` : "")
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de déplier : ${error.message}`);
    }
  },
};
