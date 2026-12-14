import { applyProfileField, isOk } from "../../utils/TokenKit.js";

const FIELDS = ["username", "avatar", "bio", "banner", "accent", "hypesquad"];

export default {
  name: "tknprofil",
  description: "Modifie le profil d'un compte via son token",
  usage: "tknprofil <token> username|avatar|bio|banner|accent|hypesquad <valeur>",
  category: "token",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const token = args[0];
    const field = String(args[1] || "").toLowerCase();
    const value = args.slice(2).join(" ").trim();
    if (!token || !FIELDS.includes(field) || !value) {
      return message.channel.send(`> Champs: ${FIELDS.join(", ")}`);
    }
    try {
      const response = await applyProfileField(token, field, value);
      if (!isOk(response)) return message.channel.send(`> ❌ HTTP ${response.status}`);
      return message.channel.send(`> ✅ \`${field}\` mis à jour.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
