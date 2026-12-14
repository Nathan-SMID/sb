import { getUser, saveEconomy } from "../../utils/EconomyStore.js";

export default {
  name: "bio",
  description: "Définit ta bio de profil",
  aliases: ["setbio", "biography"],
  usage: "bio <texte|clear>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    const text = args.join(" ").trim();

    if (!text) {
      return message.channel.send(`> 📝 Ta bio : ${u.bio || "*vide*"}\n> Définis-la avec \`${client.prefix}bio <texte>\`.`);
    }

    if (text.toLowerCase() === "clear") {
      u.bio = "";
      saveEconomy();
      return message.channel.send("> 🗑️ Bio effacée.");
    }

    u.bio = text.slice(0, 150);
    saveEconomy();
    await message.channel.send(`> ✅ Bio mise à jour : ${u.bio}`);
  },
};
