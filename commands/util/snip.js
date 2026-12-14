import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "..", "..", "data", "snippets.json");

function loadSnips() {
  try {
    if (!fs.existsSync(dataPath)) return { snippets: {} };
    return JSON.parse(fs.readFileSync(dataPath, "utf8") || "{\"snippets\":{}}");
  } catch (e) {
    return { snippets: {} };
  }
}
function saveSnips(data) {
  const dir = path.dirname(dataPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf8");
}

export default {
  name: "snip",
  aliases: ["snippet"],
  description: "Snippets rapides (add/use/list/del)",
  usage: "snip add <nom> <texte> | snip use <nom> | snip list | snip del <nom>",
  category: "util",
  cooldown: 1,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const data = loadSnips();

    if (sub === "add") {
      const name = (args[1] || "").toLowerCase();
      const text = args.slice(2).join(" ");
      if (!name || !text) return message.channel.send("> Usage: `snip add <nom> <texte>`");
      data.snippets[name] = text;
      saveSnips(data);
      return message.channel.send(`> ✅ Snippet \`${name}\` enregistré.`);
    }
    if (sub === "use") {
      const name = (args[1] || "").toLowerCase();
      if (!name) return message.channel.send("> Usage: `snip use <nom>`");
      const text = data.snippets[name];
      if (!text) return message.channel.send("> Snippet introuvable.");
      try { await message.delete(); } catch (e) {}
      return message.channel.send(text);
    }
    if (sub === "list") {
      const keys = Object.keys(data.snippets);
      if (!keys.length) return message.channel.send("> Aucun snippet.");
      return message.channel.send("> Snippets: " + keys.map(k => `\`${k}\``).join(", "));
    }
    if (sub === "del" || sub === "remove") {
      const name = (args[1] || "").toLowerCase();
      if (!name || !data.snippets[name]) return message.channel.send("> Snippet introuvable.");
      delete data.snippets[name];
      saveSnips(data);
      return message.channel.send(`> 🗑️ Snippet \`${name}\` supprimé.`);
    }
    return message.channel.send("> Usage: `snip add <nom> <texte>` | `snip use <nom>` | `snip list` | `snip del <nom>`");
  },
};
