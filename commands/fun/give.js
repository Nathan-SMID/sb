export default {
  name: "give",
  description: "Donner quelque chose à un utilisateur",
  usage: "give <texte> <@utilisateur>",
  category: "fun",
  cooldown: 2,
  async execute(client, message, args) {
    const user = message.mentions.users.first();
    const text = message.content.replace(/<@!?\d+>/g, "").trim().slice(client.prefix.length + 4).trim();
    if (!user || !text) return message.channel.send("> Usage: `give <texte> <@utilisateur>`");
    return message.channel.send(`> ${message.author} donne **${text}** à ${user} 🎁`);
  },
};
