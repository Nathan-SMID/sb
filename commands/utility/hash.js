import crypto from "node:crypto";
import { codeBlock } from "../../utils/functions.js";

const ALGOS = ["md5", "sha1", "sha256", "sha512"];

export default {
  name: "hash",
  description: "Calcule un hash (md5, sha1, sha256, sha512)",
  aliases: ["checksum", "digest"],
  usage: `hash <${ALGOS.join("|")}> <texte>`,
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let algo = (args[0] || "").toLowerCase();
    let text = args.slice(1).join(" ");

    if (!ALGOS.includes(algo)) {
      // Si pas d'algo fourni, on utilise sha256 par défaut
      if (algo && !ALGOS.includes(algo)) {
        text = args.join(" ");
        algo = "sha256";
      }
    }

    if (!text && message.reference?.messageId) {
      const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      text = ref?.content || "";
    }

    if (!text) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}hash <${ALGOS.join("|")}> <texte>\``);
    }

    const digest = crypto.createHash(algo).update(text).digest("hex");
    await message.channel.send(`> 🔑 **${algo.toUpperCase()}**\n` + codeBlock(digest, ""));
  },
};
