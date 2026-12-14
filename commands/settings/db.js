import fs from "fs";
import path from "path";
import { getSelfConfig, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "db",
  description: "Affiche, télécharge ou importe la configuration de votre compte",
  usage: "db [view|download|load]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "view").toLowerCase();
    const file = path.join(process.cwd(), "data", "self-config.json");
    if (sub === "download") {
      if (!fs.existsSync(file)) return message.channel.send("> Aucune configuration.");
      await message.channel.send({ files: [file] });
      return;
    }
    if (sub === "load") {
      try {
        const raw = JSON.parse(fs.readFileSync(file, "utf8"));
        saveStore("self-config.json", raw);
        return message.channel.send("> ✅ Configuration importée.");
      } catch (e) {
        return message.channel.send(`> ❌ ${e.message}`);
      }
    }
    return message.channel.send(`> **Configuration**\n\`\`\`json\n${JSON.stringify(getSelfConfig(), null, 2).slice(0, 1800)}\n\`\`\``);
  },
};
