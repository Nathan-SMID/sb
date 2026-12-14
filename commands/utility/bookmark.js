import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { log } from "../../utils/functions.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "..", "data");
const FILE = path.join(DATA_DIR, "bookmarks.json");

function load() {
  try {
    if (!fs.existsSync(FILE)) return {};
    return JSON.parse(fs.readFileSync(FILE, "utf8") || "{}");
  } catch {
    return {};
  }
}

function save(data) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export default {
  name: "bookmark",
  description: "Sauvegarde un message dans tes favoris",
  aliases: ["bm", "save"],
  usage: "bookmark [reply|<lien>|list|delete <id>|clear]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    try {
      const store = load();
      const uid = message.author.id;
      if (!store[uid]) store[uid] = [];

      const sub = (args[0] || "").toLowerCase();

      if (sub === "list") {
        const list = store[uid];
        if (!list.length) return message.channel.send("> 📌 Aucun bookmark enregistré.");
        const lines = list.slice(-20).map((b, i) =>
          `**${i + 1}.** ${b.content.slice(0, 80) || "(sans texte)"} — <${b.link}>`
        );
        return message.channel.send(
          `> 📌 **Bookmarks (${list.length})**\n\n${lines.join("\n")}`.slice(0, 1900)
        );
      }

      if (sub === "clear") {
        store[uid] = [];
        save(store);
        return message.channel.send("> 🗑️ Tous tes bookmarks ont été supprimés.");
      }

      if (sub === "delete") {
        const idx = parseInt(args[1], 10) - 1;
        if (isNaN(idx) || !store[uid][idx]) {
          return message.channel.send("> ❌ Index invalide. Utilise `bookmark list`.");
        }
        const [removed] = store[uid].splice(idx, 1);
        save(store);
        return message.channel.send(`> 🗑️ Bookmark supprimé : ${removed.content.slice(0, 60) || "(sans texte)"}`);
      }

      // Sauvegarde : réponse, lien, ou dernier message du salon
      let target = null;

      if (message.reference?.messageId) {
        target = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      } else if (args[0]) {
        const link = args[0];
        const m = link.match(/channels\/(\d+)\/(\d+)\/(\d+)/);
        if (m) {
          const channel = await client.channels.fetch(m[2]).catch(() => null);
          target = channel ? await channel.messages.fetch(m[3]).catch(() => null) : null;
        }
      } else {
        target = (await message.channel.messages.fetch({ limit: 2 })).filter(m => m.id !== message.id).first();
      }

      if (!target) {
        return message.channel.send(
          `> ❌ Réponds à un message, donne un lien, ou utilise \`${client.prefix}bookmark\`.\n` +
            `> Sous-commandes : \`list\`, \`delete <n>\`, \`clear\`.`
        );
      }

      store[uid].push({
        content: target.content || "",
        author: target.author?.tag || "inconnu",
        link: target.url,
        savedAt: new Date().toISOString(),
      });
      save(store);

      await message.channel.send(
        `> ✅ **Bookmark enregistré**\n` +
          `> Auteur : ${target.author?.tag}\n` +
          `> Lien : <${target.url}>`
      );
    } catch (error) {
      log(`Error in bookmark command: ${error.message}`, "error");
      await message.channel.send("> ❌ Erreur lors de la sauvegarde.");
    }
  },
};
