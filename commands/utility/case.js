const MODES = [
  "upper", "lower", "title", "sentence", "snake", "kebab",
  "camel", "pascal", "alternate", "reverse", "swap",
];

export default {
  name: "case",
  description: "Change la casse / le format d'un texte",
  aliases: ["casing", "convertcase"],
  usage: `case <${MODES.join("|")}> <texte>`,
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const mode = (args.shift() || "").toLowerCase();
    const text = args.join(" ");

    if (!mode || !MODES.includes(mode)) {
      return message.channel.send(`> ❌ Modes : ${MODES.map(m => `\`${m}\``).join(", ")}`);
    }
    if (!text) return message.channel.send("> ❌ Donne un texte à transformer.");

    const words = text.split(/\s+/).filter(Boolean);
    let out;

    switch (mode) {
      case "upper": out = text.toUpperCase(); break;
      case "lower": out = text.toLowerCase(); break;
      case "title": out = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" "); break;
      case "sentence": out = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase(); break;
      case "snake": out = words.map(w => w.toLowerCase()).join("_"); break;
      case "kebab": out = words.map(w => w.toLowerCase()).join("-"); break;
      case "camel": out = words.map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(""); break;
      case "pascal": out = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(""); break;
      case "alternate": out = [...text].map((c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase()).join(""); break;
      case "reverse": out = [...text].reverse().join(""); break;
      case "swap": out = [...text].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join(""); break;
      default: out = text;
    }

    await message.channel.send(`> **${mode}**\n${out}`);
  },
};
