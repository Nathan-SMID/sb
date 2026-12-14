import { getText } from "../../utils/TextInput.js";

const NAMED = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  laquo: "«",
  raquo: "»",
  euro: "€",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  times: "×",
  divide: "÷",
  eacute: "é",
  egrave: "è",
  agrave: "à",
  ccedil: "ç",
  ugrave: "ù",
  icirc: "î",
  ocirc: "ô",
  ecirc: "ê",
};

const ENCODE = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function encode(text) {
  return text.replace(/[&<>"']/g, c => ENCODE[c]);
}

function decode(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X"
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const key = body.toLowerCase();
    return key in NAMED ? NAMED[key] : match;
  });
}

export default {
  name: "htmlentities",
  description: "Encode ou décode les entités HTML",
  aliases: ["htmlescape", "htmlunescape"],
  usage: "htmlentities <encode|decode> <texte> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const mode = (args[0] || "").toLowerCase();
    if (mode !== "encode" && mode !== "decode") {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}htmlentities encode <texte>\` ou \`decode <texte>\``
      );
    }

    const text = await getText(message, args.slice(1));
    if (!text) return message.channel.send("> ❌ Aucun texte fourni.");

    const output = mode === "encode" ? encode(text) : decode(text);

    await message.channel.send(
      `> 🔤 **${mode === "encode" ? "Encodé" : "Décodé"}**\n\`\`\`\n${output.slice(0, 1700)}\n\`\`\``
    );
  },
};
