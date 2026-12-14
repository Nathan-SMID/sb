import { randomDrink } from "../../utils/DiversArt.js";

export default {
  name: "boissons",
  description: "Donner une boisson aléatoire",
  usage: "boissons <@utilisateur>",
  category: "divers",
  cooldown: 2,
  async execute(client, message) {
    const user = message.mentions.users.first();
    if (!user) return message.channel.send("> Usage: `boissons <@utilisateur>`");
    return message.channel.send(`> ${user} reçoit ${randomDrink()} 🥤`);
  },
};
