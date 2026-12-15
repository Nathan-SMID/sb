export default {
  name: "pinlast",
  description: "Épingle le dernier message du salon",
  aliases: ["pinlatest", "pinmessage"],
  usage: "pinlast [nombre=1]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const count = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), 5);

    try {
      const messages = await message.channel.messages.fetch({ limit: count });
      const list = [...messages.values()].filter(m => !m.pinned);

      if (!list.length) return message.channel.send("> ℹ️ Aucun message non épinglé à traiter.");

      for (const m of list) await m.pin().catch(() => null);

      await message.channel.send(`> 📌 **${list.length} message(s)** épinglé(s) dans <#${message.channel.id}>.`);
    } catch (err) {
      await message.channel.send(`> ❌ Épinglage impossible (${err.message}).`);
    }
  },
};
