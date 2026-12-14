import { loadStore, saveStore, startSelfAutomation, stopTimer } from "../../utils/SelfKit.js";

const FILE = "tag-rotation.json";

export default {
  name: "tagrotate",
  description: "Configurer la rotation de tags",
  usage: "tagrotate <set|start|stop|show|clear> ...",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { names: [], enabled: false, delay: "1h", cursor: 0 });
    if (sub === "show" || !sub) return message.channel.send(`> Rotation: ${data.enabled ? "on" : "off"} — ${data.names.join(", ") || "aucune"} — ${data.delay}`);
    if (sub === "set") {
      const names = args.slice(1).filter(Boolean).slice(0, 25);
      if (!names.length) return message.channel.send("> Usage: `tagrotate set <nom1> <nom2>...`");
      data.names = names;
      data.cursor = 0;
      saveStore(FILE, data);
      return message.channel.send(`> ✅ ${names.length} tag(s) enregistré(s).`);
    }
    if (sub === "start" || sub === "stop") {
      if (!data.names.length) return message.channel.send("> Enregistre d'abord des tags.");
      data.enabled = sub === "start";
      saveStore(FILE, data);
      stopTimer("tagrotate");
      if (data.enabled) startSelfAutomation(client);
      return message.channel.send(`> ✅ Rotation de tags: ${sub}`);
    }
    if (sub === "clear") {
      saveStore(FILE, { names: [], enabled: false, delay: "1h", cursor: 0 });
      stopTimer("tagrotate");
      return message.channel.send("> ✅ Rotation effacée.");
    }
    return message.channel.send("> Usage: `tagrotate <set|start|stop|show|clear>`");
  },
};
