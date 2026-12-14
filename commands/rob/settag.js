import { cleanId } from "../../utils/FriendKit.js";
import { patchProfile, short } from "../../utils/RobKit.js";

export default {
  name: "settag",
  description: "Applique le tag de clan d'un serveur",
  usage: "settag <guild_id|nom>",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const query = args.join(" ").trim();
    if (!query) return message.channel.send("> Usage: settag <guild_id|nom>");

    try {
      const id = cleanId(query);
      let guild = client.guilds?.cache?.get(id);
      if (!guild && id) guild = await client.guilds.fetch(id).catch(() => null);
      if (!guild) {
        const q = query.toLowerCase();
        guild = [...(client.guilds?.cache?.values?.() || [])].find(g => g.name.toLowerCase() === q || g.name.toLowerCase().includes(q));
      }
      if (!guild) return message.channel.send("> Serveur introuvable.");

      const tag = guild.tags?.tag || guild.tags?.clan_tag || guild.clan?.tag || guild.clan_tag || "";
      if (!tag) return message.channel.send("> Ce serveur n'a pas de tag de clan.");

      try {
        await patchProfile(client, { clan_tag: tag });
      } catch (e) {
        await patchProfile(client, { clan: { tag } });
      }
      return message.channel.send(`> ✅ Tag appliqué: ${short(tag, 120)} (${guild.name})`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
