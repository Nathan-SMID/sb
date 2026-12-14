export default {
  name: "ghost",
  description: "Envoie un message qui se supprime après un certain temps",
  usage: "ghost <secondes> <message>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const seconds = parseInt(args[0], 10);
    const text = args.slice(1).join(" ");
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 300 || !text) {
      return message.channel.send("> Usage: `ghost <secondes> <message>` (1..300)");
    }
    try { await message.delete().catch(() => {}); } catch (e) {}
    const sent = await message.channel.send(text).catch(() => null);
    if (sent) setTimeout(() => sent.delete().catch(() => {}), seconds * 1000);
  },
};
