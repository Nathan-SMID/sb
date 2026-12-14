const WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor " +
  "incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud " +
  "exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure " +
  "in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint " +
  "occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum"
).split(" ");

function sentence(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
  out[0] = out[0].charAt(0).toUpperCase() + out[0].slice(1);
  return out.join(" ") + ".";
}

export default {
  name: "lorem",
  description: "Génère du texte lorem ipsum",
  aliases: ["loremipsum", "faketext"],
  usage: "lorem [mots|phrases|paragraphes] [nombre]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const unit = (args[0] || "sentences").toLowerCase();
    const count = Math.min(Math.max(parseInt(args[1], 10) || 3, 1), 20);

    let out;
    if (unit.startsWith("word")) {
      const n = Math.min(Math.max(parseInt(args[1], 10) || 30, 1), 400);
      out = [];
      for (let i = 0; i < n; i++) out.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
      out = out.join(" ");
    } else if (unit.startsWith("para")) {
      out = [];
      for (let i = 0; i < count; i++) {
        const s = [];
        const sCount = 3 + Math.floor(Math.random() * 3);
        for (let j = 0; j < sCount; j++) s.push(sentence(8 + Math.floor(Math.random() * 8)));
        out.push(s.join(" "));
      }
      out = out.join("\n\n");
    } else {
      out = [];
      for (let i = 0; i < count; i++) out.push(sentence(8 + Math.floor(Math.random() * 10)));
      out = out.join(" ");
    }

    await message.channel.send(`> 📄 **Lorem ipsum**\n${out}`.slice(0, 1990));
  },
};
