import { loadStore, mask } from "../../utils/SelfKit.js";

export default {
  name: "gettoken",
  description: "Récupère votre propre token lié à votre ID dans la base de données",
  usage: "gettoken [--full]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const tokens = loadStore("tokens.json", {});
    const id = client.user?.id;
    const token = tokens[id] || client.token;
    if (!token) return message.channel.send("> Aucun token enregistré.");
    const value = args.includes("--full") ? token : mask(token);
    return message.channel.send(`> Token de \`${id}\`: \`${value}\``);
  },
};
