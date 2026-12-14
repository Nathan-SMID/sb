export default {
  name: "webhooksend",
  description: "Envoie un message via un webhook",
  aliases: ["sendwebhook", "hooksend"],
  usage: "webhooksend <url|ID> <message>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageWebhooks"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = args.shift() || "";
    const text = args.join(" ").trim();
    if (!target || !text) return message.channel.send(`> ❌ Usage : \`${client.prefix}webhooksend <url|ID> <message>\``);

    try {
      let hook;
      if (/^https?:\/\/discord(app)?\.com\/api\/webhooks\//.test(target)) {
        hook = { send: (content) => fetch(target, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        }) };
      } else {
        const id = target.replace(/\D/g, "");
        hook = await client.fetchWebhook(id).catch(() => null);
      }

      if (!hook) return message.channel.send("> ❌ Webhook introuvable.");

      if (typeof hook.send === "function") {
        await hook.send(text.slice(0, 1900));
      }
      await message.channel.send("> ✅ Message envoyé via le webhook.");
    } catch (error) {
      await message.channel.send(`> ❌ Impossible d'envoyer : ${error.message}`);
    }
  },
};
