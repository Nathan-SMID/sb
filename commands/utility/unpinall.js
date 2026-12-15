export default {
  name: "unpinall",
  description: "Retire tous les messages épinglés du salon",
  aliases: ["unpinmessages", "clearpins"],
  usage: "unpinall [confirm]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    const confirmed = args.some(a => ["confirm", "oui", "yes"].includes(a.toLowerCase()));

    try {
      const pins = await message.channel.messages.fetchPinned();
      if (!pins.size) return message.channel.send("> 📌 Aucun message épinglé à retirer.");

      if (!confirmed) {
        return message.channel.send(
          `> ⚠️ **${pins.size} message(s)** épinglé(s) seront désépinglés.\n` +
            `> Confirme avec \`${client.prefix}unpinall confirm\`.`
        );
      }

      let done = 0;
      for (const m of pins.values()) {
        const ok = await m.unpin().then(() => true).catch(() => false);
        if (ok) done++;
      }

      await message.channel.send(`> 📌 **${done}/${pins.size}** message(s) désépinglé(s).`);
    } catch (err) {
      await message.channel.send(`> ❌ Opération impossible (${err.message}).`);
    }
  },
};
