export default {
  name: "createwebhook",
  description: "Crée un webhook dans le salon actuel avec le nom spécifié.",
  usage: "createwebhook <nom>",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["ManageWebhooks"],
  cooldown: 10,

  async execute(client, message, args) {
    const name = args.join(" ").trim().slice(0, 80);
    if (!name) return message.channel.send("> Usage: `createwebhook <nom>`");
    if (!message.channel?.createWebhook) return message.channel.send("> Salon non supporté.");
    try {
      const wh = await message.channel.createWebhook({ name });
      return message.channel.send(`> ✅ Webhook créé: \`${wh.name}\` (${wh.id})`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
