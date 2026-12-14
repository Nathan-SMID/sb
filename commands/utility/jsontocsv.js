import { codeBlock } from "../../utils/functions.js";
import { getText } from "../../utils/TextInput.js";

function escapeCell(value) {
  if (value === null || value === undefined) return "";
  const str = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export default {
  name: "jsontocsv",
  description: "Convertit du JSON en CSV",
  aliases: ["json2csv"],
  usage: "jsontocsv <json> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = (await getText(message, args))
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```$/, "")
      .trim();

    if (!raw) return message.channel.send("> ❌ Fournis du JSON ou réponds à un message.");

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      return message.channel.send(`> ❌ JSON invalide : \`${err.message}\``);
    }

    const rows = Array.isArray(parsed) ? parsed : [parsed];
    if (!rows.length) return message.channel.send("> ❌ Tableau vide.");

    if (rows.some(r => r === null || typeof r !== "object" || Array.isArray(r))) {
      return message.channel.send("> ❌ Attendu : un objet ou un tableau d'objets plats.");
    }

    const headers = [];
    for (const row of rows) {
      for (const key of Object.keys(row)) if (!headers.includes(key)) headers.push(key);
    }

    const lines = [headers.map(escapeCell).join(",")];
    for (const row of rows) {
      lines.push(headers.map(h => escapeCell(row[h])).join(","));
    }

    await message.channel.send(
      `> 📄 **JSON → CSV** (${rows.length} ligne(s), ${headers.length} colonne(s))\n` +
        codeBlock(lines.join("\n").slice(0, 1700), "csv")
    );
  },
};
