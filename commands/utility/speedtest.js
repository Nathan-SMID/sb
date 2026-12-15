import axios from "axios";

const BYTES = 10_000_000;

export default {
  name: "speedtest",
  description: "Mesure le débit descendant depuis Cloudflare",
  aliases: ["bandwidthtest", "debit"],
  usage: "speedtest",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 20,

  async execute(client, message) {
    const loading = await message.channel.send("> 📶 Test de débit en cours…").catch(() => null);

    try {
      const start = Date.now();
      const res = await axios.get(`https://speed.cloudflare.com/__down?bytes=${BYTES}`, {
        timeout: 30000,
        responseType: "arraybuffer",
        maxContentLength: BYTES * 2,
        headers: { "User-Agent": "AzurSB/1.2" },
      });

      const elapsed = Date.now() - start;
      const bytes = res.data?.byteLength || res.data?.length || 0;
      const seconds = elapsed / 1000;
      const mbps = (bytes * 8) / seconds / 1_000_000;

      const result =
        `> 📶 **Débit descendant**\n` +
        `> **${mbps.toFixed(2)} Mbps** (${(bytes / 1_000_000).toFixed(1)} Mo en ${seconds.toFixed(2)} s)\n` +
        `> Machine : ~${(bytes / seconds / 1_000_000).toFixed(2)} Mo/s`;

      if (loading?.edit) await loading.edit(result).catch(() => message.channel.send(result));
      else await message.channel.send(result);
    } catch (err) {
      const text = `> ❌ Test impossible (${err.code || err.message}).`;
      if (loading?.edit) await loading.edit(text).catch(() => message.channel.send(text));
      else await message.channel.send(text);
    }
  },
};
