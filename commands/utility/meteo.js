export default {
  name: "meteo",
  description: "Affiche les informations météo pour une ville",
  usage: "meteo <ville>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const city = args.join(" ").trim();
    if (!city) return message.channel.send("> Usage: `meteo <ville>`");
    try {
      const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=3`);
      const txt = (await res.text()).trim();
      return message.channel.send(`> ${txt.slice(0, 500)}`);
    } catch (e) {
      return message.channel.send("> ❌ Météo indisponible.");
    }
  },
};
