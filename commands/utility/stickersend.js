export default {
  name: "stickersend",
  description: "Envoie un sticker du serveur",
  aliases: ["sendsticker", "sticker"],
  usage: "stickersend <nom|ID>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const query = args.join(" ").trim().toLowerCase();
    const cache = message.guild?.stickers?.cache;
    const globalCache = client.stickers?.cache;

    if (!query) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}stickersend <nom du sticker>\``);
    }

    const pool = [...(cache?.values?.() || []), ...(globalCache?.values?.() || [])];
    const id = query.replace(/\D/g, "");

    const sticker = pool.find(s => s.id === id)
      || pool.find(s => s.name?.toLowerCase() === query)
      || pool.find(s => s.name?.toLowerCase().includes(query));

    if (!sticker) return message.channel.send(`> ❌ Sticker **${query}** introuvable.`);

    try {
      await message.channel.send({ stickers: [sticker.id] });
    } catch (err) {
      await message.channel.send(`> ❌ Envoi impossible (${err.message}).`);
    }
  },
};
