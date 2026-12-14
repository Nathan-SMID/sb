export default {
  name: "bringall",
  description: "Ramène tous les membres connectés en vocal du serveur dans votre salon vocal actuel.",
  usage: "bringall",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const me = message.guild.members?.cache?.get(client.user?.id);
    const target = me?.voice?.channelId;
    if (!target) return message.channel.send("> Tu dois être en vocal.");

    const members = message.guild.members?.cache?.filter(m => m.voice?.channelId && m.voice.channelId !== target && m.id !== client.user?.id);
    if (!members?.size) return message.channel.send("> Aucun membre à déplacer.");

    let moved = 0;
    for (const m of members.values()) {
      try {
        await m.voice.setChannel(target);
        moved++;
      } catch (e) {}
    }
    return message.channel.send(`> ✅ ${moved} membre(s) déplacé(s) vers <#${target}>.`);
  },
};
