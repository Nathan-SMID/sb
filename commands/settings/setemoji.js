import fs from "fs";
import yaml from "js-yaml";
import { loadConfig } from "../../utils/functions.js";

export default {
  name: "setemoji",
  description: "Changer l'emoji du menu d'aide",
  usage: "setemoji <emoji>",
  category: "settings",
  cooldown: 2,
  async execute(client, message, args) {
    const emoji = args[0];
    if (!emoji) return message.channel.send("> Usage: `setemoji <emoji>`");
    const c = loadConfig(true);
    c.selfbot = c.selfbot || {};
    c.selfbot.help_emoji = emoji;
    fs.writeFileSync("config.yaml", yaml.dump(c));
    client.config = c;
    return message.channel.send(`> ✅ Emoji du help: ${emoji}`);
  },
};
