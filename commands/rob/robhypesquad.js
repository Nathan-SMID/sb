import { resolveUser, cleanId } from "../../utils/FriendKit.js";
import { getProfile, setHouse } from "../../utils/RobKit.js";

const HOUSES = { 1: "Bravery", 2: "Brilliance", 3: "Balance" };

export default {
  name: "robhypesquad",
  description: "Copie la maison HypeSquad",
  usage: "robhypesquad <@utilisateur|ID>",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const id = resolveUser(client, message, args[0])?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: robhypesquad <@utilisateur|ID>");

    try {
      const profile = await getProfile(client, id);
      if (!profile.house) return message.channel.send("> Aucune maison HypeSquad trouvée.");
      await setHouse(client, profile.house);
      return message.channel.send(`> ✅ Maison HypeSquad copiée: **${HOUSES[profile.house] || profile.house}**`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
