import axios from "axios";

function normalize(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

export default {
  name: "curl",
  description: "Récupère le début d'une page ou d'une réponse HTTP",
  aliases: ["fetchurl", "httppreview"],
  usage: "curl <url> [octets]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const url = normalize(args[0]);
    if (!url) return message.channel.send(`> ❌ Usage : \`${client.prefix}curl example.com\``);

    const limit = Math.min(Math.max(parseInt(args[1], 10) || 800, 100), 1500);

    try {
      const started = Date.now();
      const res = await axios.get(url, {
        timeout: 15000,
        maxRedirects: 5,
        maxContentLength: 400000,
        responseType: "text",
        transformResponse: [data => data],
        validateStatus: () => true,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; AzurSB/1.2)" },
      });

      const elapsed = Date.now() - started;
      const body = typeof res.data === "string" ? res.data : JSON.stringify(res.data, null, 2);
      const preview = body.replace(/\s+/g, " ").trim().slice(0, limit);

      await message.channel.send(
        `> 🌐 **${url}**\n` +
          `> Statut **${res.status}** • ${elapsed} ms • ${body.length} octet(s) • ${res.headers["content-type"] || "type inconnu"}\n` +
          "```\n" + preview + "\n```"
      );
    } catch (err) {
      await message.channel.send(`> ❌ Requête échouée (${err.code || err.message}).`);
    }
  },
};
