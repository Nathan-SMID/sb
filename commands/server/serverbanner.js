export default {
  name: "serverbanner",
  description: "Affiche ou change la bannière du serveur",
  aliases: ["sbanner", "guildbannerset"],
  usage: "serverbanner [url|reset]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const sub = (args[0] || "").toLowerCase();

    if (sub === "reset") {
      try {
        await message.guild.setBanner(null);
        return message.channel.send("> ✅ Bannière du serveur réinitialisée.");
      } catch (error) {
        return message.channel.send(`> ❌ Impossible de réinitialiser : ${error.message}`);
      }
    }

    if (sub && /^https?:\/\//.test(args[0])) {
      try {
        await message.guild.setBanner(args[0]);
        const url = message.guild.bannerURL({ size: 1024 });
        return message.channel.send(`> ✅ Bannière mise à jour.\n> ${url}`);
      } catch (error) {
        return message.channel.send(`> ❌ Impossible de changer la bannière : ${error.message}`);
      }
    }

    const banner = message.guild.bannerURL({ size: 1024, dynamic: true });
    await message.channel.send(
      banner
        ? `> 🖼️ **Bannière de ${message.guild.name}**\n> ${banner}`
        : `> ❌ Ce serveur n'a pas de bannière.`
    );
  },
};
