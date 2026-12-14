import { codeBlock } from "../../utils/functions.js";

function b64url(str) {
  return Buffer.from(str.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

export default {
  name: "jwtdecode",
  description: "Décode un JWT (sans vérifier la signature)",
  aliases: ["jwt", "decodejwt"],
  usage: "jwtdecode <token>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const token = args.join(" ").trim();
    if (!token) return message.channel.send(`> ❌ Usage : \`${client.prefix}jwtdecode <token>\``);

    const parts = token.split(".");
    if (parts.length !== 3) return message.channel.send("> ❌ JWT invalide (3 parties attendues).");

    try {
      const header = JSON.parse(b64url(parts[0]));
      const payload = JSON.parse(b64url(parts[1]));

      const out =
        `**Header**\n${codeBlock(JSON.stringify(header, null, 2), "json")}\n` +
        `**Payload**\n${codeBlock(JSON.stringify(payload, null, 2), "json")}`;

      await message.channel.send(`> 🔓 **JWT décodé** (signature non vérifiée)\n${out}`.slice(0, 1900));
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de décoder : ${error.message}`);
    }
  },
};
