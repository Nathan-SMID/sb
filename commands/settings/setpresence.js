const STATUSES = ["online", "idle", "dnd", "invisible"];

export default {
  name: "setpresence",
  description: "Définit le statut en ligne (online/idle/dnd/invisible)",
  usage: "setpresence <online|idle|dnd|invisible|reset>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const status = String(args[0] || "").toLowerCase();
    if (![...STATUSES, "reset"].includes(status)) return message.channel.send(`> Statuts: ${STATUSES.join(", ")}, reset`);
    try {
      await client.user.setStatus(status === "reset" ? "online" : status);
      return message.channel.send(`> ✅ Statut: \`${status}\``);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
