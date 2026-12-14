export default {
  name: "binary",
  aliases: ["tobin", "frombin"],
  description: "Encode/Décode en binaire",
  usage: "binary <texte> | binary decode <binaire>",
  category: "text",
  cooldown: 1,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const decode = sub === "decode" || sub === "dec" || sub === "frombin";
    const raw = decode ? args.slice(1).join(" ") : args.join(" ");
    if (!raw) return message.channel.send("❌ Texte ?");

    if (decode) {
      const bytes = raw.trim().split(/[\s,]+/).filter(Boolean);
      if (!bytes.length || bytes.some(byte => !/^[01]{1,8}$/.test(byte))) {
        return message.channel.send("❌ Binaire invalide.");
      }
      const value = Buffer.from(bytes.map(byte => parseInt(byte, 2))).toString("utf8");
      return message.channel.send(value.slice(0, 1900));
    }
    const value = [...raw].map(char => char.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");
    return message.channel.send(value.slice(0, 1900));
  },
};
