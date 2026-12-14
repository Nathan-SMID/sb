export default {
  name: "serverbannerurl",
  description: "Donne l'URL de la bannière du serveur",
  aliases: ["bannerurl", "guildbannerurl"],
  usage: "serverbannerurl",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const banner = message.guild.bannerURL({ size: 2048, dynamic: true, format: "png" });
    if (!banner) return message.channel.send("> ❌ Ce serveur n'a pas de bannière.");

    await message.channel.send(`> 🖼️ **URL de la bannière**\n> ${banner}`);
  },
};
