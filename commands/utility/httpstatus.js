import { STATUS_CODES } from "node:http";

const RANGE_LABELS = {
  "1": "1xx — Information",
  "2": "2xx — Succès",
  "3": "3xx — Redirection",
  "4": "4xx — Erreur client",
  "5": "5xx — Erreur serveur",
};

export default {
  name: "httpstatus",
  description: "Décrit un code de statut HTTP",
  aliases: ["httpcode", "codestatus"],
  usage: "httpstatus <code|1xx..5xx|list>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const query = (args[0] || "").toLowerCase().replace(/x+$/, "");
    const all = Object.entries(STATUS_CODES).map(([code, text]) => ({ code: Number(code), text }));

    if (!args[0] || query === "list") {
      const ranges = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
      for (const { code } of all) ranges[String(code)[0]]++;
      return message.channel.send(
        `> 🌐 **Codes HTTP** (${all.length} connus)\n` +
          Object.entries(ranges).map(([r, n]) => `> ${RANGE_LABELS[r]} : ${n}`).join("\n") +
          `\n> Exemple : \`${client.prefix}httpstatus 404\` ou \`${client.prefix}httpstatus 4\``
      );
    }

    if (/^[1-5]$/.test(query)) {
      const list = all.filter(({ code }) => String(code).startsWith(query));
      return message.channel.send(
        `> 🌐 **${RANGE_LABELS[query]}** (${list.length})\n` +
          list.map(({ code, text }) => `> \`${code}\` — ${text}`).join("\n").slice(0, 1900)
      );
    }

    const code = parseInt(args[0], 10);
    if (!Number.isInteger(code) || code < 100 || code > 599) {
      return message.channel.send(
        `> ❌ Code invalide. Exemple : \`${client.prefix}httpstatus 418\``
      );
    }

    const text = STATUS_CODES[code];
    if (!text) {
      return message.channel.send(`> ⚠️ \`${code}\` — pas de libellé standard connu.`);
    }

    await message.channel.send(
      `> 🌐 **${code}** — ${text}\n> Catégorie : ${RANGE_LABELS[String(code)[0]] || "inconnue"}`
    );
  },
};
