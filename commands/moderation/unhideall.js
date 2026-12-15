export default {
  name: "unhideall",
  description: "Rend visibles tous les salons cachés du serveur",
  aliases: ["unhidechannels", "showall"],
  usage: "unhideall",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageChannels"],
  cooldown: 12,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const everyone = message.guild.roles?.everyone;
    if (!everyone) return message.channel.send("> ⚠️ Rôle @everyone introuvable.");

    const channels = [...message.guild.channels.cache.values()].filter(
      (c) => c.permissionOverwrites?.edit && c.type !== "GUILD_CATEGORY"
    );

    if (!channels.length) return message.channel.send("> 📭 Aucun salon à traiter.");

    let done = 0;
    for (const channel of channels) {
      const over = channel.permissionsFor?.(everyone);
      if (over?.has?.("ViewChannel")) continue;

      try {
        await channel.permissionOverwrites.edit(everyone, { ViewChannel: true });
        done++;
      } catch {
        // permission insuffisante sur ce salon
      }
    }

    await message.channel.send(`> 👁️ **${done}/${channels.length}** salon(s) rendu(s) visible(s).`);
  },
};
