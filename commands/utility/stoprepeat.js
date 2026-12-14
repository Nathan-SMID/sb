import { removeRepeat } from "../../utils/ToolKit.js";

export default {
  name: "stoprepeat",
  description: "Arrête la répétition dans ce salon.",
  usage: "stoprepeat",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const removed = removeRepeat(message.channel.id);
    return message.channel.send(removed
      ? "> ✅ Répétition arrêtée dans ce salon."
      : "> Aucune répétition active dans ce salon."
    );
  },
};
