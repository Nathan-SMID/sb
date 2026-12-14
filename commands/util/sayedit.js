export default {
  name: "sayedit",
  description: "Envoyer puis éditer rapidement un message",
  usage: "sayedit <texte> || <nouveau texte>",
  category: "util",
  cooldown: 3,
  async execute(client, message, args) {
    const parts = args.join(" ").split("||");
    const first = (parts[0] || "").trim();
    const second = (parts[1] || "").trim();
    if (!first) return message.channel.send("> Usage: `sayedit <texte> || <nouveau texte>`");
    try { await message.delete(); } catch (e) {}
    const sent = await message.channel.send(first);
    if (second) await sent.edit(second).catch(() => {});
  },
};
