export default {
  name: "stream",
  description: "Lance une diffusion URL depuis un compte secondaire dans le vocal du compte principal",
  usage: "stream <URL> [salon] | stream presence <URL> [titre] | stream presence off | stream account <User ID> | stream unaccount <User ID> | stream off [salon] | stream list",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    return message.channel.send("> ⚠️ stream: feature avancée non implémentée (nécessite compte secondaire/voice gateway).");
  },
};
