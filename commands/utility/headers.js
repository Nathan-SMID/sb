import axios from "axios";

function normalize(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

export default {
  name: "headers",
  description: "Affiche les en-têtes HTTP d'une URL",
  aliases: ["httpheaders", "headreq"],
  usage: "headers <url>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const url = normalize(args[0]);
    if (!url) return message.channel.send(`> ❌ Usage : \`${client.prefix}headers example.com\``);

    try {
      const res = await axios.head(url, {
        timeout: 12000,
        maxRedirects: 5,
        validateStatus: () => true,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; AzurSB/1.2)" },
      });

      const interesting = [
        "server", "content-type", "content-length", "date", "last-modified",
        "cache-control", "strict-transport-security", "content-security-policy",
        "x-frame-options", "x-powered-by", "location", "set-cookie",
      ];

      const entries = Object.entries(res.headers || {})
        .filter(([key]) => interesting.includes(key.toLowerCase()))
        .map(([key, value]) => {
          const text = Array.isArray(value) ? value.join(" ; ") : String(value);
          return `> \`${key}\` : ${text.slice(0, 160)}`;
        });

      await message.channel.send(
        `> 🌐 **${url}**\n> Statut : **${res.status}**\n` +
          (entries.length ? entries.join("\n") : "> Aucun en-tête notable.")
      );
    } catch (err) {
      await message.channel.send(`> ❌ Impossible de joindre \`${url}\` (${err.code || err.message}).`);
    }
  },
};
