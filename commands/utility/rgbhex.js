function clamp(n) {
  return Math.min(255, Math.max(0, Math.round(n)));
}

function toHex(r, g, b) {
  return "#" + [r, g, b].map(v => clamp(v).toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  const clean = hex.replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export default {
  name: "rgbhex",
  description: "Convertit entre RGB et hexadécimal",
  aliases: ["hextorgb", "rgbtohex", "colorconvert"],
  usage: "rgbhex <r> <g> <b>  |  rgbhex <#hex>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    if (!args.length) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}rgbhex 255 128 0\` ou \`${client.prefix}rgbhex #ff8000\``
      );
    }

    // Mode hexadécimal
    if (args.length === 1) {
      const rgb = fromHex(args[0]);
      if (!rgb) return message.channel.send("> ❌ Hex invalide (ex : `#ff8000` ou `f80`).");
      return message.channel.send(
        `> 🎨 **${toHex(rgb.r, rgb.g, rgb.b)}**\n> rgb(${rgb.r}, ${rgb.g}, ${rgb.b})\n` +
          `> Décimal : \`${(rgb.r << 16) | (rgb.g << 8) | rgb.b}\``
      );
    }

    const r = parseInt(args[0], 10);
    const g = parseInt(args[1], 10);
    const b = parseInt(args[2], 10);
    if ([r, g, b].some(v => isNaN(v) || v < 0 || v > 255)) {
      return message.channel.send("> ❌ Chaque composante doit être entre 0 et 255.");
    }

    await message.channel.send(`> 🎨 **${toHex(r, g, b)}**\n> rgb(${r}, ${g}, ${b})`);
  },
};
