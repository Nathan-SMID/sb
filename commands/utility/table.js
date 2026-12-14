import { codeBlock } from "../../utils/functions.js";

function pad(text, width) {
  const value = String(text);
  return value + " ".repeat(Math.max(0, width - value.length));
}

export default {
  name: "table",
  description: "Construit un tableau texte",
  aliases: ["tableau", "tabulate"],
  usage: "table colonne1,colonne2 | ligne1a,ligne1b | ligne2a,ligne2b",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ");
    if (!raw.includes(",")) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}table Nom,Âge | Alice,30 | Bob,25\``
      );
    }

    const rows = raw
      .split(/[|;]/)
      .map(row => {
        const cells = row.split(",").map(cell => cell.trim());
        while (cells.length && !cells[cells.length - 1]) cells.pop();
        return cells;
      })
      .filter(row => row.length > 0);

    if (!rows.length) return message.channel.send("> ❌ Aucune donnée.");

    const cols = Math.max(...rows.map(r => r.length));
    const widths = Array.from({ length: cols }, (_, c) =>
      Math.max(3, ...rows.map(r => (r[c] || "").length))
    );

    const line = (l, m, r) =>
      l + widths.map(w => "─".repeat(w + 2)).join(m) + r;

    const formatRow = row =>
      "│" + widths.map((w, c) => ` ${pad(row[c] || "", w)} `).join("│") + "│";

    const out = [
      line("┌", "┬", "┐"),
      formatRow(rows[0]),
      line("├", "┼", "┤"),
      ...rows.slice(1).map(formatRow),
      line("└", "┴", "┘"),
    ].join("\n");

    await message.channel.send(
      `> 📊 **Tableau** (${rows.length - 1} ligne(s), ${cols} colonne(s))\n` +
        codeBlock(out.slice(0, 1800), "")
    );
  },
};
