import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "bienvenue.json");
const DEFAULT = { enabled: false, channelId: "", message: "Bienvenue {user} sur le serveur !", delay: 0 };

function load() {
  try { return { ...DEFAULT, ...JSON.parse(fs.readFileSync(FILE, "utf8") || "{}") }; } catch (e) { return { ...DEFAULT }; }
}
function save(d) { fs.writeFileSync(FILE, JSON.stringify(d, null, 2), "utf8"); }

export default {
  name: "bienvenue",
  description: "Messages de bienvenue",
  usage: "bienvenue <#salon|id|ici> [message] [delay] | on/off | status | delay <s>",
  category: "fun",
  cooldown: 3,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const d = load();
    if (sub === "on" || sub === "off") { d.enabled = sub === "on"; save(d); return message.channel.send(`> bienvenue: **${sub}**`); }
    if (sub === "status") return message.channel.send(`> Enabled: **${d.enabled}** | Salon: ${d.channelId || "auto"} | Délai: ${d.delay}s\n> Message: ${d.message}`);
    if (sub === "delay") { d.delay = Math.max(parseInt(args[1], 10) || 0, 0); save(d); return message.channel.send(`> ⏱️ Délai: ${d.delay}s`); }
    if (sub === "ici") d.channelId = message.channel.id;
    else if (message.mentions.channels.first()) d.channelId = message.mentions.channels.first().id;
    else if (/^\d{15,20}$/.test(sub)) d.channelId = sub;
    else return message.channel.send("> Usage: `bienvenue <#salon|id|ici> [message] [delay]`");
    const rest = message.content.split(" ").slice(sub === "ici" ? 2 : 3).join(" ").trim();
    if (rest) d.message = rest.replace(/\\n/g, "\n");
    save(d);
    return message.channel.send("> ✅ Message de bienvenue enregistré.");
  },
};
