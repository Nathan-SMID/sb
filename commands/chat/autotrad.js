import { loadChat, saveChat } from "../../utils/ChatSettings.js";

export default {
  name: "autotrad",
  description: "Auto-traduction des messages",
  usage: "autotrad <langue|off>",
  category: "chat",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "off").toLowerCase();
    const data = loadChat();
    data.autotrad = v;
    saveChat(data);
    return message.channel.send(v === "off" ? "> autotrad: **off**" : `> autotrad → **${v}**`);
  },
};
