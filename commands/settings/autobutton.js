import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "autobutton",
  description: "Clique automatiquement les boutons des messages envoyés dans un salon",
  usage: "autobutton <salon> | autobutton off <salon> | autobutton off all | autobutton status",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const data = loadStore("autobutton.json", { channels: [] });
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "status" || !sub) return message.channel.send(`> Salons: ${data.channels.map(id => `<#${id}>`).join(" ") || "aucun"}`);
    if (sub === "off") {
      const target = String(args[1] || "").toLowerCase();
      data.channels = target === "all" ? [] : data.channels.filter(id => id !== cleanId(args[1]));
      saveStore("autobutton.json", data);
      return message.channel.send("> ✅ Salon(s) retiré(s).");
    }
    const id = cleanId(args[0]) || message.channel.id;
    if (!data.channels.includes(id)) data.channels.push(id);
    data.channels = data.channels.slice(0, 100);
    saveStore("autobutton.json", data);
    return message.channel.send(`> ✅ Autobutton activé dans <#${id}>.`);
  },
};
