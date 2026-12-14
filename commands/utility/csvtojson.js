import { codeBlock } from "../../utils/functions.js";
import { multilineText } from "../../utils/TextInput.js";

// Parseur CSV minimal : gère les guillemets et les virgules échappées.
function parseCsv(text, delimiter) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter(r => r.some(cell => cell.trim() !== ""));
}

export default {
  name: "csvtojson",
  description: "Convertit du CSV en JSON",
  aliases: ["csv2json"],
  usage: "csvtojson [dél] <csv> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let raw = multilineText(message, args);
    if (!raw.trim() && message.reference?.messageId) {
      const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      raw = ref?.content || "";
    }
    raw = raw.replace(/^```(?:csv)?\s*/i, "").replace(/```$/, "").trim();

    if (!raw) return message.channel.send(`> ❌ Fournis du CSV ou réponds à un message.`);

    const delimiter = raw.includes(";") && !raw.includes(",") ? ";" : ",";
    const rows = parseCsv(raw, delimiter);

    if (!rows.length) return message.channel.send("> ❌ CSV vide.");

    const headers = rows[0].map((h, i) => h.trim() || `col${i + 1}`);
    const objects = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i] ?? ""; });
      return obj;
    });

    await message.channel.send(
      `> 📄 **CSV → JSON** (${objects.length} ligne(s), ${headers.length} colonne(s))\n` +
        codeBlock(JSON.stringify(objects, null, 2).slice(0, 1700), "json")
    );
  },
};
