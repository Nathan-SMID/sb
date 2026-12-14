import { pickAssetImages } from "../../utils/AssetPicker.js";

export default {
  name: "mandin",
  description: "Envoie une photo aléatoire de Mandin",
  usage: "mandin",
  category: "fun",
  cooldown: 3,

  async execute(client, message) {
    const [file] = pickAssetImages("mandin", 1);
    if (!file) {
      return message.channel.send("> ❌ Aucune image trouvée dans `assets/mandin`.");
    }

    return message.channel.send({
      content: "📸 **Mandin**",
      files: [file],
    });
  },
};
