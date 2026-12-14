import { resolveUser, cleanId } from "../../utils/FriendKit.js";
import { getProfile, patchProfile, short } from "../../utils/RobKit.js";

export default {
  name: "robbio",
  description: "Copie la bio d'un utilisateur",
  usage: "robbio <@utilisateur|ID>",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const id = resolveUser(client, message, args[0])?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: robbio <@utilisateur|ID>");

    try {
      const profile = await getProfile(client, id);
      if (!profile.bio) return message.channel.send("> Bio introuvable.");
      await patchProfile(client, { bio: profile.bio });
      return message.channel.send(`> ✅ Bio copiée depuis ${profile.tag || id}\n> ${short(profile.bio, 500)}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
