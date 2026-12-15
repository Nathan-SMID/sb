export default {
  name: "channelrename",
  description: "Renomme un salon",
  aliases: ["renamesalon", "chanrename"],
  usage: "channelrename [#salon|ID] <nouveau nom>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const mention = message.mentions?.channels?.first();
    const id = /^\d{15,20}$/.test(args[0] || "") ? args[0] : "";
    const channel = mention || (id ? message.guild.channels.cache.get(id) : null) || null;
    const rest = mention ? args : id ? args.slice(1) : args;
    const target = channel || message.channel;

    const name = rest.join(" ").trim();
    if (!name) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}channelrename #salon nouveau-nom\` ou \`${client.prefix}channelrename nouveau-nom\` (salon courant).`
      );
    }

    const next = (name || "").replace(/\s+/g, "-").slice(0, 100);
    if (!next) {
      return message.channel.send(`> ❌ Précise le nouveau nom. Salon actuel : **${target.name}**.`);
    }

    try {
      const old = target.name;
      await target.setName(next, `Renommé par ${message.author.username}`);
      await message.channel.send(`> ✏️ **${old}** → **${next}**`);
    } catch (err) {
      await message.channel.send(`> ❌ Renommage impossible (${err.message}).`);
    }
  },
};
