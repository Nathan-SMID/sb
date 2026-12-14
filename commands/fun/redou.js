import path from "node:path";
import { pickAssetImages } from "../../utils/AssetPicker.js";

export default {
  name: "redou",
  description: "Jeu des 7 différences avec deux photos de Redou",
  usage: "redou",
  category: "fun",
  cooldown: 5,

  async execute(client, message) {
    const files = pickAssetImages("redou", 2);
    if (files.length < 2) {
      return message.channel.send("> ❌ Il faut au moins 2 images dans `assets/redou`.");
    }

    return message.channel.send({
      content: "🔍 **Jeu des 7 différences**\nTrouve les 7 différences entre ces deux photos de Redou !",
      files: files.map(file => ({ attachment: file, name: path.basename(file) })),
    });
  },
};
