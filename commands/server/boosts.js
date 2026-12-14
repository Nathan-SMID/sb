import { getBoostSlots } from "../../utils/ServerKit.js";

export default {
  name: "boosts",
  description: "Commande Boosts",
  usage: "boosts",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    try {
      const slots = await getBoostSlots(client);
      if (!slots.length) return message.channel.send("> Aucun emplacement Nitro disponible.");
      const lines = slots.map((slot, index) => {
        const guild = client.guilds.cache.get(slot.guildId || "")?.name || slot.guildId || "aucun";
        const cooldown = slot.cooldownEndsAt ? ` — cooldown: ${new Date(slot.cooldownEndsAt).toUTCString()}` : "";
        return `${index + 1}. \`${slot.id}\` — ${guild}${cooldown}`;
      });
      return message.channel.send([`> **${slots.length} emplacement(s)**`, ...lines.map(line => `> ${line}`)].join("\n"));
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
