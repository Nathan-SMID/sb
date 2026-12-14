import axios from "axios";
import { loadConfig } from "../../utils/functions.js";

export default {
  name: "generateimage",
  description: "Générer une image avec Stability AI",
  usage: "generateimage <description>",
  category: "fun",
  cooldown: 10,
  async execute(client, message, args) {
    const prompt = args.join(" ");
    if (!prompt) return message.channel.send("> Usage: `generateimage <description>`");
    const key = loadConfig().api?.stability_key;
    if (!key) return message.channel.send("> ❌ Clé `api.stability_key` absente de `config.yaml`.");
    try {
      const res = await axios.post(
        "https://api.stability.ai/v2beta/stable-image/generate/sd3",
        { prompt, output_format: "png" },
        { headers: { Authorization: `Bearer ${key}`, Accept: "image/*" }, responseType: "arraybuffer", timeout: 60000 }
      );
      await message.channel.send({ files: [{ attachment: Buffer.from(res.data), name: "image.png" }] });
    } catch (e) {
      return message.channel.send("> ❌ Génération impossible: " + (e.response?.status || e.message));
    }
  },
};
