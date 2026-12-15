export default {
  name: "slowmodeall",
  description: "Applique un délai de messagerie à tous les salons textuels du serveur",
  aliases: ["slowall", "slowmodeglobal"],
  usage: "slowmodeall <secondes | off>",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageChannels"],
  cooldown: 15,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const raw = (args[0] || "").toLowerCase();
    const seconds = raw === "off" || raw === "0" ? 0 : parseInt(raw, 10);

    if (!Number.isFinite(seconds)) {
      return message.channel.send(`> ℹ️ Usage : \`${client.prefix}slowmodeall <0-21600>\` ou \`off\`.`);
    }

    const capped = Math.min(Math.max(seconds, 0), 21600);
    const channels = [...message.guild.channels.cache.values()].filter(
      (c) => c.type === "GUILD_TEXT" || c.type === "GUILD_NEWS"
    );

    if (!channels.length) return message.channel.send("> 📭 Aucun salon textuel à traiter.");

    let done = 0;
    for (const channel of channels) {
      try {
        await channel.setRateLimitPerUser(capped);
        done++;
      } catch {
        // salon sans permission ou indisponible
      }
    }

    await message.channel.send(
      `> ⏱️ Délai ${capped === 0 ? "désactivé" : `réglé à ${capped}s`} sur **${done}/${channels.length}** salon(s).`
    );
  },
};
