import { pickAssetImages } from "../../utils/AssetPicker.js";

export default {
  name: "harrypoter",
  description: "Envoie une photo aléatoire du stagiaire",
  usage: "harrypoter",
  category: "fun",
  cooldown: 3,

  async execute(client, message) {
    const [file] = pickAssetImages("stagiaire", 1);
    if (!file) {
      return message.channel.send("> ❌ Aucune image trouvée dans `assets/stagiaire`.");
    }

    return message.channel.send({
      content: "🪄 **Harry Poter**",
      files: [file],
    });
  },
};
