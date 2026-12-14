import { loadChat, saveChat } from "../../utils/ChatSettings.js";

export default {
  name: "autocorrect",
  description: "Auto-correction orthographique",
  usage: "autocorrect <on/off>",
  category: "chat",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off"].includes(v)) return message.channel.send("> Usage: `autocorrect <on/off>`");
    const data = loadChat();
    data.autocorrect = v === "on";
    saveChat(data);
    return message.channel.send(`> autocorrect: **${v}**`);
  },
};
