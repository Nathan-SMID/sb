import { resolveUser, cleanId } from "../../utils/FriendKit.js";
import { getProfile, patchProfile, short } from "../../utils/RobKit.js";

export default {
  name: "robpronoms",
  description: "Copie les pronoms d'un utilisateur",
  usage: "robpronoms <@utilisateur|ID>",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const id = resolveUser(client, message, args[0])?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: robpronoms <@utilisateur|ID>");

    try {
      const profile = await getProfile(client, id);
      if (!profile.pronouns) return message.channel.send("> Pronoms introuvables.");
      await patchProfile(client, { pronouns: profile.pronouns });
      return message.channel.send(`> ✅ Pronoms copiés: ${short(profile.pronouns, 200)}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
