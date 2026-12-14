export default {
  name: "legit",
  description: "Invite les utilisateurs à react et vouch",
  usage: "legit",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    const sent = await message.channel.send("> ✅ Compte legit — réagis avec ✅ et vouch si tout va bien.");
    try { await sent.react("✅"); } catch (e) {}
    return sent;
  },
};
