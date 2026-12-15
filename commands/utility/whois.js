import axios from "axios";

function cleanDomain(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split(":")[0];
}

export default {
  name: "whois",
  description: "Infos d'enregistrement d'un domaine via RDAP",
  aliases: ["rdap", "domaininfo"],
  usage: "whois <domaine>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const domain = cleanDomain(args[0]);
    if (!domain || !domain.includes(".")) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}whois example.com\``);
    }

    try {
      const { data } = await axios.get(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
        timeout: 12000,
        headers: { "User-Agent": "AzurSB/1.2 (+whois)", Accept: "application/rdap+json, application/json" },
      });

      const events = (data.events || []).map(e => `${e.eventAction} : ${String(e.eventDate).slice(0, 10)}`);
      const entities = (data.entities || [])
        .map(e => {
          const role = (e.roles || []).join("/");
          const vcard = (e.vcardArray?.[1] || []).find(v => v[0] === "fn");
          return vcard ? `${vcard[3]} (${role})` : role;
        })
        .filter(Boolean)
        .slice(0, 4);
      const servers = (data.nameservers || []).map(n => n.ldhName).filter(Boolean);

      await message.channel.send(
        `> 🌐 **${data.ldhName || domain}**\n` +
          `> Statut : ${(data.status || []).join(", ") || "inconnu"}\n` +
          (events.length ? `> Dates : ${events.join(" • ").slice(0, 300)}\n` : "") +
          (entities.length ? `> Contacts : ${entities.join(" • ")}\n` : "") +
          (servers.length ? `> NS : ${servers.slice(0, 6).join(", ")}` : "")
      );
    } catch (err) {
      const code = err.response?.status;
      await message.channel.send(
        `> ❌ Échec pour **${domain}**${code ? ` (HTTP ${code})` : ""}. Le TLD est peut-être non couvert par RDAP.`
      );
    }
  },
};
