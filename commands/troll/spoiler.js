export default {
  name: "spoiler",
  description: "Envoie un spoiler troll",
  usage: "spoiler <message>",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const text = args.join(" ").trim();
    if (!text) return message.channel.send("> Usage: `spoiler <message>`");
    await message.channel.send(`||${text.slice(0, 1900)}||`).catch(() => {});
  },
};
