import { getSelfConfig, setFlag } from "../../utils/SelfKit.js";

export default {
  name: "toggleactivity",
  description: "Active/désactive les paramètres d'activité",
  usage: "toggleactivity [on/off]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (sub !== "on" && sub !== "off") return message.channel.send(`> Activité: ${getSelfConfig().flags.activity ? "on" : "off"}`);
    setFlag("activity", sub === "on");
    return message.channel.send(`> ✅ Activité: ${sub}`);
  },
};
