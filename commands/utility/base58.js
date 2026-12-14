const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function encode(buffer) {
  let num = BigInt("0x" + buffer.toString("hex") || "0");
  let out = "";
  while (num > 0n) {
    const rem = num % 58n;
    num /= 58n;
    out = ALPHABET[Number(rem)] + out;
  }
  for (const byte of buffer) {
    if (byte === 0) out = "1" + out;
    else break;
  }
  return out || "1";
}

function decode(str) {
  let num = 0n;
  for (const char of str) {
    const idx = ALPHABET.indexOf(char);
    if (idx === -1) throw new Error(`Caractère invalide : ${char}`);
    num = num * 58n + BigInt(idx);
  }
  let hex = num.toString(16);
  if (hex.length % 2) hex = "0" + hex;
  const buf = Buffer.from(hex, "hex");
  let pad = 0;
  for (const char of str) {
    if (char === "1") pad++;
    else break;
  }
  return Buffer.concat([Buffer.alloc(pad), buf]);
}

export default {
  name: "base58",
  description: "Encode / décode en Base58",
  aliases: ["b58"],
  usage: "base58 <enc|dec> <texte>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const mode = (args.shift() || "").toLowerCase();
    const text = args.join(" ");

    if (!mode || !text || !["enc", "encode", "dec", "decode"].includes(mode)) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}base58 enc <texte>\` ou \`${client.prefix}base58 dec <base58>\``);
    }

    try {
      if (mode.startsWith("enc")) {
        return message.channel.send(`> 🔡 **Base58**\n\`${encode(Buffer.from(text, "utf8"))}\``);
      }
      const out = decode(text.trim()).toString("utf8");
      await message.channel.send(`> 🔤 **Texte**\n${out}`);
    } catch (error) {
      await message.channel.send(`> ❌ ${error.message}`);
    }
  },
};
