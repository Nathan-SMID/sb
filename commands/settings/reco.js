export default {
  name: "reco",
  description: "Reconnecte votre session SelfBot (refresh)",
  usage: "reco",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message) {
    try {
      if (typeof client.reconnect === "function") client.reconnect();
      else if (client.ws?.close) client.ws.close(4000, "reco");
      else throw new Error("Méthode de reconnexion indisponible");
      return message.channel.send("> ✅ Reconnexion lancée.");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
