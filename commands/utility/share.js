export default {
  name: "share",
  description: "Partage ton statut / RPC / Spotify avec un utilisateur (acceptation requise)",
  usage: "share <status|rpc|spotify> <@utilisateur>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    return message.channel.send("> ⚠️ share: non implémenté dans ce build.");
  },
};
