import { codeBlock } from "../../utils/functions.js";
import { multilineText } from "../../utils/TextInput.js";

// "a.b[0].c" -> ["a","b",0,"c"]
function parsePath(path) {
  const tokens = [];
  let buffer = "";

  for (let i = 0; i < path.length; i++) {
    const ch = path[i];
    if (ch === ".") {
      if (buffer) tokens.push(buffer);
      buffer = "";
    } else if (ch === "[") {
      if (buffer) tokens.push(buffer);
      buffer = "";
      const close = path.indexOf("]", i);
      if (close === -1) throw new Error("Crochet `[` non fermé");
      const inner = path.slice(i + 1, close).trim();
      if (/^\d+$/.test(inner)) tokens.push(Number(inner));
      else if (/^["'].*["']$/.test(inner)) tokens.push(inner.slice(1, -1));
      else if (inner) tokens.push(inner);
      i = close;
    } else {
      buffer += ch;
    }
  }

  if (buffer) tokens.push(buffer);
  return tokens;
}

export default {
  name: "jsonpath",
  description: "Extrait une valeur d'un JSON par chemin",
  aliases: ["jsonquery", "jq"],
  usage: "jsonpath <chemin> <json> | (json en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    if (!args.length) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}jsonpath user.name {"user":{"name":"Nathan"}}\``
      );
    }

    let pathArg = args[0];
    let rest = args.slice(1);

    if (pathArg.startsWith("$")) pathArg = pathArg.slice(1);
    if (pathArg.startsWith(".")) pathArg = pathArg.slice(1);

    const text = multilineText(message, rest)
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```$/, "")
      .trim();

    if (!text) {
      return message.channel.send("> ❌ Fournis le JSON (ou réponds à un message qui le contient).");
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      return message.channel.send(`> ❌ JSON invalide : \`${err.message}\``);
    }

    let tokens;
    try {
      tokens = parsePath(pathArg);
    } catch (err) {
      return message.channel.send(`> ❌ Chemin invalide : \`${err.message}\``);
    }

    let current = data;
    for (const token of tokens) {
      if (current === null || current === undefined) break;
      current = current[token];
    }

    if (current === undefined) {
      return message.channel.send(`> ❌ Chemin **${pathArg}** introuvable dans le JSON.`);
    }

    const isText = typeof current === "string";
    const printed = isText ? current : JSON.stringify(current, null, 2);

    await message.channel.send(
      `> 🔎 **$${pathArg}** — \`${typeof current}\`\n` +
        (isText ? printed.slice(0, 1700) : codeBlock(printed.slice(0, 1700), "json"))
    );
  },
};
