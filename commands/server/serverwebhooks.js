export default {
  name: "serverwebhooks",
  description: "Liste les webhooks du serveur",
  aliases: ["webhooks", "webhooklist"],
  usage: "serverwebhooks",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageWebhooks"],
  cooldown: 5,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    try {
      const hooks = await message.guild.fetchWebhooks().catch(() => null);
      const collection = hooks ?? new Map();
      if (!collection.size) return message.channel.send("> ℹ️ Aucun webhook sur ce serveur.");

      const lines = [...collection.values()].slice(0, 25).map((h, i) =>
        `**${i + 1}.** ${h.name} → #${h.channel?.name ?? "?"} \`${h.id}\``
      );
      await message.channel.send(
        `> 🪝 **Webhooks (${collection.size})**\n\n${lines.join("\n")}`.slice(0, 1900)
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de récupérer les webhooks : ${error.message}`);
    }
  },
};
