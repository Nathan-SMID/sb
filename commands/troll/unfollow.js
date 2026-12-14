import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "unfollow",
  description: "Annule l'effet de la commande follow.",
  usage: "unfollow",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const data = loadTroll();
    data.follow = { targetId: null, guildId: null, active: false };
    saveTroll(data);
    return message.channel.send("> ✅ Follow désactivé.");
  },
};
