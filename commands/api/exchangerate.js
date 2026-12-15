import axios from "axios";

const BASE = "https://open.er-api.com/v6/latest";

export default {
  name: "exchangerate",
  description: "Taux de change d'une devise",
  aliases: ["currencyrate", "tauxchange"],
  usage: "exchangerate <DEVISE> [devise cible] [montant]",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const base = String(args[0] || "EUR").toUpperCase();
    const target = String(args[1] || "USD").toUpperCase();
    const amount = Math.max(parseFloat((args[2] || "1").replace(",", ".")) || 1, 0);

    if (!/^[A-Z]{3}$/.test(base) || !/^[A-Z]{3}$/.test(target)) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}exchangerate EUR USD 100\``
      );
    }

    try {
      const { data } = await axios.get(`${BASE}/${base}`, { timeout: 10000 });

      if (data.result !== "success") {
        return message.channel.send(`> ❌ Devise **${base}** inconnue.`);
      }

      const rate = data.rates?.[target];
      if (!rate) return message.channel.send(`> ❌ Devise cible **${target}** inconnue.`);

      const converted = amount * rate;

      await message.channel.send(
        `> 💱 **${amount.toLocaleString("fr-FR")} ${base} = ${converted.toLocaleString("fr-FR", { maximumFractionDigits: 4 })} ${target}**\n` +
          `> 1 ${base} = ${rate} ${target}\n` +
          `> Mise à jour : ${data.time_last_update_utc || "—"}`
      );
    } catch (err) {
      await message.channel.send(`> ❌ Service de change indisponible (${err.code || err.message}).`);
    }
  },
};
