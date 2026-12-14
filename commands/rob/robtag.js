import { resolveUser, cleanId } from "../../utils/FriendKit.js";
import { getProfile, patchProfile, short } from "../../utils/RobKit.js";

export default {
  name: "robtag",
  description: "Copie le tag de clan d'un utilisateur",
  usage: "robtag <@utilisateur|ID>",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const id = resolveUser(client, message, args[0])?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: robtag <@utilisateur|ID>");

    try {
      const profile = await getProfile(client, id);
      const tag = profile.clanTag;
      if (!tag) return message.channel.send("> Tag de clan introuvable.");

      try {
        await patchProfile(client, { clan_tag: tag });
      } catch (e) {
        await patchProfile(client, { clan: { tag } });
      }
      return message.channel.send(`> ✅ Tag de clan copié: ${short(tag, 120)}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
