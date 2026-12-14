export default {
  name: "watch",
  description: "Fait regarder un Go Live par un compte depuis un salon vocal (watch RTC)",
  usage: "watch <User ID> [salon] [diffuseur] | watch off [User ID] | watch list",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    return message.channel.send("> ⚠️ watch: feature avancée non implémentée (nécessite RTC/compte secondaire).");
  },
};
