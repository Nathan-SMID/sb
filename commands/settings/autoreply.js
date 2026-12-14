import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "..", "..", "data", "autoreplies.json");

function loadRules() {
  try {
    if (!fs.existsSync(dataPath)) return { rules: [] };
    const raw = fs.readFileSync(dataPath, "utf8");
    return JSON.parse(raw || "{\"rules\":[]}");
  } catch (e) {
    return { rules: [] };
  }
}

function saveRules(data) {
  const dir = path.dirname(dataPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf8");
}

export default {
  name: "autoreply",
  aliases: ["ar"],
  description: "Gérer les auto-réponses (add/list/del)",
  usage: "autoreply <add|list|del> ...",
  category: "settings",
  cooldown: 2,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const data = loadRules();

    if (sub === "add") {
      // usage: autoreply add <trigger> | <reply>
      const joined = args.slice(1).join(" ");
      const parts = joined.split("|");
      if (parts.length < 2) return message.channel.send("> Usage: `autoreply add <trigger> | <réponse>`");
      const trigger = parts[0].trim().toLowerCase();
      const reply = parts.slice(1).join("|").trim();
      if (!trigger || !reply) return message.channel.send("> Trigger et réponse requis.");
      data.rules.push({ trigger, reply });
      saveRules(data);
      return message.channel.send(`> ✅ Auto-réponse ajoutée: \`${trigger}\``);
    }

    if (sub === "list") {
      if (!data.rules.length) return message.channel.send("> Aucune auto-réponse configurée.");
      const lines = data.rules.map((r, i) => `${i + 1}. **${r.trigger}** → ${r.reply.length > 80 ? r.reply.slice(0, 80) + "..." : r.reply}`);
      return message.channel.send(lines.join("\n"));
    }

    if (sub === "del" || sub === "remove") {
      const idx = parseInt(args[1], 10);
      if (isNaN(idx) || idx < 1 || idx > data.rules.length) return message.channel.send("> Usage: `autoreply del <numéro>` (voir `autoreply list`)");
      const removed = data.rules.splice(idx - 1, 1)[0];
      saveRules(data);
      return message.channel.send(`> 🗑️ Supprimé: \`${removed.trigger}\``);
    }

    return message.channel.send("> Usage: `autoreply add <trigger> | <réponse>` / `autoreply list` / `autoreply del <n>`");
  },
};
