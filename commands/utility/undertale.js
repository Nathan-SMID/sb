const NOMS = ["sans", "papyrus", "undyne", "alphys", "asgore", "toriel", "flowey", "chara", "frisk"];

function box(name, text) {
  const width = 52;
  const clean = text.slice(0, 320);
  const lines = [];
  let current = "";
  for (const word of clean.split(/\s+/)) {
    if ((current + " " + word).trim().length > width - 8) {
      lines.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current);
  const top = `+${"-".repeat(width)}+`;
  const body = lines.map(line => `| ${line.padEnd(width - 2)} |`).join("\n");
  return `\`\`\`\n[ ${name.toUpperCase()} ]\n${top}\n${body}\n${top}\n\`\`\``;
}

export default {
  name: "undertale",
  description: "Génère une boîte de dialogue style Undertale",
  usage: "undertale <nom> <texte> | undertale <texte>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ").trim();
    if (!raw) return message.channel.send("> Usage: `undertale <nom> <texte>`");
    let name = "sans";
    let text = raw;
    const first = String(args[0] || "").toLowerCase();
    if (NOMS.includes(first)) {
      name = first;
      text = args.slice(1).join(" ").trim() || "* ...";
    } else {
      text = `* ${raw}`;
    }
    return message.channel.send(box(name, text));
  },
};
