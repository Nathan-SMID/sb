import tls from "node:tls";

function inspect(host, port) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      { host, port, servername: host, rejectUnauthorized: false, timeout: 10000 },
      () => {
        const cert = socket.getPeerCertificate();
        const protocol = socket.getProtocol();
        socket.end();
        resolve({ cert, protocol });
      }
    );

    socket.on("timeout", () => {
      socket.destroy();
      reject(new Error("délai dépassé"));
    });
    socket.on("error", err => reject(err));
  });
}

export default {
  name: "sslcheck",
  description: "Inspecte le certificat TLS d'un domaine",
  aliases: ["certinfo", "tlsinfo"],
  usage: "sslcheck <domaine> [port]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    const host = String(args[0] || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .split(":")[0];

    if (!host) return message.channel.send(`> ❌ Usage : \`${client.prefix}sslcheck example.com\``);

    const port = parseInt(args[1], 10) || 443;

    try {
      const { cert, protocol } = await inspect(host, port);

      if (!cert || !cert.valid_to) {
        return message.channel.send(`> ⚠️ Aucun certificat lisible sur **${host}:${port}**.`);
      }

      const validTo = new Date(cert.valid_to);
      const daysLeft = Math.floor((validTo - Date.now()) / 86400000);
      const issuer = cert.issuer?.O || cert.issuer?.CN || "inconnu";
      const subject = cert.subject?.CN || host;
      const san = (cert.subjectaltname || "").split(",").length;

      await message.channel.send(
        `> 🔒 **${host}:${port}** (${protocol || "TLS"})\n` +
          `> Sujet : ${subject}\n` +
          `> Émetteur : ${issuer}\n` +
          `> Validité : ${new Date(cert.valid_from).toLocaleDateString("fr-FR")} → ${validTo.toLocaleDateString("fr-FR")}\n` +
          `> Expire dans **${daysLeft} jour(s)**${daysLeft < 15 ? " ⚠️" : ""}\n` +
          `> SAN : ${san} nom(s) • Série : ${String(cert.serialNumber || "").slice(0, 24)}`
      );
    } catch (err) {
      await message.channel.send(`> ❌ Connexion TLS impossible sur **${host}:${port}** (${err.message}).`);
    }
  },
};
