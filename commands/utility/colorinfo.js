const NAMES = [
  ["#000000", "Noir"], ["#ffffff", "Blanc"], ["#ff0000", "Rouge"],
  ["#00ff00", "Vert"], ["#0000ff", "Bleu"], ["#ffff00", "Jaune"],
  ["#ffa500", "Orange"], ["#800080", "Violet"], ["#ffc0cb", "Rose"],
  ["#a52a2a", "Marron"], ["#808080", "Gris"], ["#00ffff", "Cyan"],
  ["#ff00ff", "Magenta"], ["#008080", "Turquoise"], ["#000080", "Marine"],
  ["#4b0082", "Indigo"], ["#c0c0c0", "Argent"], ["#ffd700", "Or"],
  ["#adff2f", "Vert pomme"], ["#2f4f4f", "Gris ardoise"],
];

function nearest(r, g, b) {
  const parse = hex => ({
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  });

  let best = null;
  let bestDist = Infinity;
  for (const [hex, name] of NAMES) {
    const c = parse(hex);
    const dist = (c.r - r) ** 2 + (c.g - g) ** 2 + (c.b - b) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = { hex, name };
    }
  }
  return best;
}

function toHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default {
  name: "colorinfo",
  description: "Détaille une couleur (rgb, hsl, nom approchant)",
  aliases: ["infocouleur", "colorname"],
  usage: "colorinfo <#hex>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = (args[0] || "").replace(/^#/, "");
    const full = raw.length === 3 ? raw.split("").map(c => c + c).join("") : raw;
    if (!/^[0-9a-f]{6}$/i.test(full)) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}colorinfo #ff8000\``);
    }

    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const hsl = toHsl(r, g, b);
    const near = nearest(r, g, b);
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

    await message.channel.send(
      `> 🎨 **#${full.toUpperCase()}**\n` +
        `> RGB : \`rgb(${r}, ${g}, ${b})\`\n` +
        `> HSL : \`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)\`\n` +
        `> Nom proche : **${near.name}** (${near.hex})\n` +
        `> Luminance : ${(luminance * 100).toFixed(1)}% — texte ${luminance > 0.5 ? "sombre" : "clair"} lisible\n` +
        `> https://singlecolorimage.com/get/${full}/120x120`
    );
  },
};
