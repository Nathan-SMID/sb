export default {
  name: "time",
  description: "Affiche l'heure actuelle dans une ville spécifiée",
  usage: "time <ville>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const city = args.join(" ").trim();
    if (!city) return message.channel.send("> Usage: `time <ville>`");
    try {
      const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=%l:+%c+%t+%H:%M`);
      const txt = (await res.text()).trim();
      return message.channel.send(`> ${txt.slice(0, 500)}`);
    } catch (e) {
      return message.channel.send("> ❌ Impossible de récupérer l'heure.");
    }
  },
};
