import { loadStore, mask, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "lowtoken",
  description: "Envoyer un token",
  usage: "lowtoken [token|--full]",
  category: "token",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const tokens = loadStore("tokens.json", {});
    const id = client.user?.id;
    const full = args.includes("--full");
    const supplied = args.find(arg => arg !== "--full");
    if (supplied) {
      tokens[id] = supplied;
      saveStore("tokens.json", tokens);
      return message.channel.send(`> ✅ Token enregistré: \`${mask(supplied)}\``);
    }
    const token = tokens[id] || client.token;
    if (!token) return message.channel.send("> Aucun token disponible.");
    return message.channel.send(`> Token: \`${full ? token : mask(token)}\``);
  },
};
