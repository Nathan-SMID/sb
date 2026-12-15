import net from "node:net";

const PORTS = [21, 22, 23, 25, 53, 80, 110, 143, 443, 465, 587, 993, 995, 1433, 3306, 3389, 5432, 6379, 8080, 8443, 27017];
const TIMEOUT = 900;
const CONCURRENCY = 8;

function probe(host, port) {
  return new Promise(resolve => {
    const socket = new net.Socket();
    let settled = false;

    const done = open => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ port, open });
    };

    socket.setTimeout(TIMEOUT);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
    socket.connect(port, host);
  });
}

export default {
  name: "portscan",
  description: "Teste les ports TCP courants d'un hôte",
  aliases: ["portcheck", "scanports"],
  usage: "portscan <hôte> [ports séparés par des virgules]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 20,

  async execute(client, message, args) {
    const host = String(args[0] || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .split(":")[0];

    if (!host) return message.channel.send(`> ❌ Usage : \`${client.prefix}portscan example.com\``);

    let ports = PORTS;
    if (args[1]) {
      const custom = args[1].split(",").map(p => parseInt(p, 10)).filter(p => p > 0 && p < 65536);
      if (custom.length) ports = [...new Set(custom)].slice(0, 60);
    }

    const started = Date.now();
    const results = [];

    for (let i = 0; i < ports.length; i += CONCURRENCY) {
      const batch = ports.slice(i, i + CONCURRENCY);
      const settled = await Promise.all(batch.map(port => probe(host, port)));
      results.push(...settled);
    }

    const open = results.filter(r => r.open).map(r => r.port);
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);

    await message.channel.send(
      `> 🔎 **${host}** — ${ports.length} port(s) testés en ${elapsed} s\n` +
        (open.length
          ? `> ✅ Ouverts : ${open.map(p => `\`${p}\``).join(" ")}`
          : `> ❌ Aucun port ouvert parmi la sélection.`)
    );
  },
};
