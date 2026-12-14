export default {
  name: "webhookcreate",
  description: "Crée un webhook dans le salon",
  aliases: ["newwebhook", "addwebhook"],
  usage: "webhookcreate <nom>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageWebhooks"],
  cooldown: 4,

  async execute(client, message, args) {
    const name = args.join(" ").trim() || "Webhook";
    if (!message.channel.createWebhook) {
      return message.channel.send("> ❌ Ce salon ne supporte pas les webhooks.");
    }
    try {
      const hook = await message.channel.createWebhook(name.slice(0, 80), {});
      await message.channel.send(
        `> 🪝 **Webhook créé**\n> Nom : ${hook.name}\n> ID : \`${hook.id}\`\n> URL : ${hook.url}`
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de créer le webhook : ${error.message}`);
    }
  },
};
