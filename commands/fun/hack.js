export default {
  name: "hack",
  description: "Simulation de piratage",
  usage: "hack",
  category: "fun",
  cooldown: 10,
  async execute(client, message) {
    const lines = [
      "> Initialisation...",
      "> Connexion au mainframe ████████ 100%",
      "> Injection de paquets...",
      "> 01001101 01000001 01000100",
      "> Bypass: OK",
      "> Système compromis 😎",
    ];
    let out = "";
    for (const l of lines) {
      out += l + "\n";
      await message.channel.send("```\n" + out + "```").then(m => setTimeout(() => m.edit("```\n" + out + "```").catch(() => {}), 200)).catch(() => {});
    }
  },
};
