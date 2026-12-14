export const ARTS = {
  chill: ["  ( ͡° ͜ʖ ͡°)", "   ✌️  CHILL ✌️", "  ~~~~~~~~~~~~"],
  coeur: ["   ❤️ ❤️   ❤️ ❤️", "  ❤️   ❤️ ❤️   ❤️", "   ❤️       ❤️", "     ❤️   ❤️", "       ❤️"],
  crane: ["   ______", "  /      \\", " |  ()  ()  |", "  \\   __   /", "   |______|", "    | | |"],
  genius: ["    🧠", "  G É N I E", "  _________", " / 100%   /", " \\_______/"],
  hacker: ["  > initializing...", "  > accessing mainframe_", "  > override: OK", "  > 01001101 01000001", "  > system pwned 😎"],
  heart: ["    ♥ ♥   ♥ ♥", "   ♥   ♥ ♥   ♥", "    ♥       ♥", "      ♥   ♥", "        ♥"],
  idk: ["   ¯\\_(ツ)_/¯", "      idk"],
  idkk: ["  (╯°□°）╯︵ ┻━┻", "     idkk"],
  issou: ["   ⟨ ͡° ͜ʖ ͡°⟩", "    ISSOU", "  ~~~~~~~~~"],
  king: ["    ♛", "  K I N G", "  ♛♛♛♛♛"],
  luffy: ["   🏴‍☠️  LUFFY", "   __________", "  /  MEAT!   \\", "  \\__________/"],
  panique: ["  AAAAAAAAAAAAAA", "  😱 PANIQUE 😱", "  AAAAAAAAAAAAAA"],
  sad: ["   😢", "   .  .  .", "   sad"],
  sasuke: ["   🦅", "  SASUKE", "  sharingan 👁"],
  shock: ["   😱 ⚡ 😱", "   SHOCK!"],
  skull: ["    ☠️", "  💀 SKULL 💀", "  ___________", " /           \\"],
  smart: ["   🧠", "   SMART", "   IQ: 200"],
  toxic: ["   ☠️", "  TOXIC ☠️", "  ~~~~~~~~~"],
  troll: ["   🤡", "  TROLL 🤡", "  __________", " /  LOL     /"],
  wolf: ["   🐺  🐺  🐺", "  WOLF PACK", "     👀 👀"],
};

export function render(key, userText = "") {
  const art = ARTS[key] || [""];
  const head = userText ? `> ${userText}\n\n` : "> ";
  return head + "```\n" + art.join("\n") + "\n```";
}

export const DRINKS = ["☕ café", "🍵 thé", "🧃 jus", "🍺 bière", "🥤 soda", "🍹 cocktail", "🥛 lait", "🍷 vin", "🍾 champagne", "🧉 maté"];

export function randomDrink() {
  return DRINKS[Math.floor(Math.random() * DRINKS.length)];
}

export function makeCommand(name, key, description) {
  return {
    name,
    description,
    usage: name,
    category: "divers",
    cooldown: 2,
    async execute(client, message) {
      try { await message.delete(); } catch (e) {}
      return message.channel.send(render(key));
    },
  };
}
