// Table de conversion vers une unité de base par catégorie
const TABLE = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, nmi: 1852 },
  mass: { mg: 1e-6, g: 0.001, kg: 1, t: 1000, oz: 0.0283495, lb: 0.453592, st: 6.35029 },
  data: { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4, pb: 1024 ** 5 },
  time: { ms: 0.001, s: 1, min: 60, h: 3600, d: 86400, wk: 604800, yr: 31536000 },
  speed: { "m/s": 1, "km/h": 0.277778, mph: 0.44704, kn: 0.514444, "ft/s": 0.3048 },
  volume: { ml: 0.001, l: 1, cup: 0.236588, pt: 0.473176, qt: 0.946353, gal: 3.78541, floz: 0.0295735 },
  area: { "mm2": 1e-6, "cm2": 1e-4, "m2": 1, "km2": 1e6, ha: 10000, acre: 4046.86, "ft2": 0.092903 },
};

const TEMP = ["c", "f", "k", "°c", "°f"];

function convertTemp(value, from, to) {
  let c;
  if (from.startsWith("f")) c = (value - 32) * 5 / 9;
  else if (from.startsWith("k")) c = value - 273.15;
  else c = value;

  if (to.startsWith("f")) return c * 9 / 5 + 32;
  if (to.startsWith("k")) return c + 273.15;
  return c;
}

export default {
  name: "convert",
  description: "Convertit des unités (longueur, masse, données, temps, vitesse, volume, surface, température)",
  aliases: ["unit", "units"],
  usage: "convert <valeur> <de> <vers>  (ex: convert 10 km mi)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    if (args.length < 3) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}convert <valeur> <unité> <vers>\`\n` +
          `> Ex : \`${client.prefix}convert 10 km mi\` • \`${client.prefix}convert 100 f c\`\n` +
          `> Catégories : ${Object.keys(TABLE).join(", ")}, temp`
      );
    }

    const value = parseFloat(args[0].replace(",", "."));
    const from = args[1].toLowerCase();
    const to = args[2].toLowerCase();

    if (isNaN(value)) return message.channel.send("> ❌ Valeur numérique invalide.");

    // Température
    if (TEMP.includes(from) && TEMP.includes(to)) {
      const res = convertTemp(value, from.replace("°", ""), to.replace("°", ""));
      return message.channel.send(`> 🌡️ **${value}${from} = ${Number(res.toFixed(4))}${to}**`);
    }

    for (const [category, units] of Object.entries(TABLE)) {
      if (from in units && to in units) {
        const base = value * units[from];
        const res = base / units[to];
        return message.channel.send(`> 📐 **${value} ${from} = ${Number(res.toFixed(6))} ${to}** (${category})`);
      }
    }

    await message.channel.send(`> ❌ Unités incompatibles ou inconnues : \`${from}\` → \`${to}\`.`);
  },
};
