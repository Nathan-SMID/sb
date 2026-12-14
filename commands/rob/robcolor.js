import { resolveUser, cleanId } from "../../utils/FriendKit.js";
import { getProfile, patchProfile } from "../../utils/RobKit.js";

export default {
  name: "robcolor",
  description: "Copie la couleur d'accent et de bannière",
  usage: "robcolor <@utilisateur|ID>",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const id = resolveUser(client, message, args[0])?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: robcolor <@utilisateur|ID>");

    try {
      const profile = await getProfile(client, id);
      const body = {};
      if (profile.accent_color !== null && profile.accent_color !== undefined) body.accent_color = profile.accent_color;
      if (profile.banner_color !== null && profile.banner_color !== undefined) body.banner_color = profile.banner_color;
      if (!Object.keys(body).length) return message.channel.send("> Couleur introuvable.");

      await patchProfile(client, body);
      return message.channel.send(`> ✅ Couleurs copiées depuis ${profile.tag || id}\n> ${JSON.stringify(body)}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
