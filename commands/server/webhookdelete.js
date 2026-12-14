export default {
  name: "webhookdelete",
  description: "Supprime un webhook par ID",
  aliases: ["delwebhook", "removewebhook"],
  usage: "webhookdelete <ID>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageWebhooks"],
  cooldown: 3,

  async execute(client, message, args) {
    const id = (args[0] || "").replace(/\D/g, "");
    if (!/^\d{15,20}$/.test(id)) return message.channel.send(`> ❌ Usage : \`${client.prefix}webhookdelete <ID>\``);

    try {
      let hook = null;
      if (message.channel.fetchWebhooks) {
        const hooks = await message.channel.fetchWebhooks();
        hook = hooks.get(id);
      }
      if (!hook && client.fetchWebhook) hook = await client.fetchWebhook(id).catch(() => null);
      if (!hook) return message.channel.send("> ❌ Webhook introuvable.");

      await hook.delete();
      await message.channel.send(`> 🗑️ Webhook \`${id}\` supprimé.`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de supprimer : ${error.message}`);
    }
  },
};
