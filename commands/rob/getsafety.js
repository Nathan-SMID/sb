import { getSafetyHub, short } from "../../utils/RobKit.js";

export default {
  name: "getsafety",
  description: "Affiche le safety-hub du compte",
  usage: "getsafety",
  category: "rob",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    try {
      const data = await getSafetyHub(client);
      const raw = JSON.stringify(data, null, 2) || "{}";
      const lines = ["> **Safety Hub**"];

      if (data?.classifications) lines.push(`> Classifications: ${short(JSON.stringify(data.classifications), 500)}`);
      if (data?.restrictions) lines.push(`> Restrictions: ${short(JSON.stringify(data.restrictions), 500)}`);
      if (data?.verification) lines.push(`> Vérification: ${short(JSON.stringify(data.verification), 300)}`);
      if (data?.user?.flags !== undefined) lines.push(`> Flags utilisateur: ${data.user.flags}`);

      lines.push("```json", short(raw, 1700), "```");
      return message.channel.send(lines.join("\n"));
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
