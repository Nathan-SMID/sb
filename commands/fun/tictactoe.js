const games = new Map();

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winner(b) {
  for (const [a, c, d] of LINES) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(Boolean) ? "draw" : null;
}

function board(b) {
  const cell = (i) => b[i] || ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"][i];
  return `\n${cell(0)} ${cell(1)} ${cell(2)}\n${cell(3)} ${cell(4)} ${cell(5)}\n${cell(6)} ${cell(7)} ${cell(8)}`;
}

function botMove(b) {
  const free = b.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  // tente de gagner, sinon bloque, sinon aléatoire
  for (const mark of ["O", "X"]) {
    for (const i of free) {
      const copy = [...b];
      copy[i] = mark;
      if (winner(copy) === mark) return i;
    }
  }
  return free[Math.floor(Math.random() * free.length)];
}

export default {
  name: "tictactoe",
  description: "Joue au morpion contre le bot",
  aliases: ["ttt", "morpion"],
  usage: "tictactoe [1-9|stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = message.channel.id;
    let g = games.get(key);
    const arg = (args[0] || "").toLowerCase();

    if (!g || arg === "new" || arg === "restart") {
      g = { board: Array(9).fill(null) };
      games.set(key, g);
      return message.channel.send(`> ⭕ **Morpion** — tu es X, le bot O.\n${board(g.board)}\n> Joue avec \`${client.prefix}tictactoe <1-9>\`.`);
    }

    if (arg === "stop") {
      games.delete(key);
      return message.channel.send("> 🛑 Partie arrêtée.");
    }

    const pos = parseInt(arg, 10) - 1;
    if (isNaN(pos) || pos < 0 || pos > 8) return message.channel.send("> ❌ Choisis une case entre 1 et 9.");
    if (g.board[pos]) return message.channel.send("> ⚠️ Case déjà prise.");

    g.board[pos] = "X";
    let w = winner(g.board);

    if (!w) {
      const move = botMove(g.board);
      g.board[move] = "O";
      w = winner(g.board);
    }

    if (w === "X") { games.delete(key); return message.channel.send(`> 🎉 **Tu as gagné !**\n${board(g.board)}`); }
    if (w === "O") { games.delete(key); return message.channel.send(`> 🤖 **Le bot gagne.**\n${board(g.board)}`); }
    if (w === "draw") { games.delete(key); return message.channel.send(`> 🤝 **Match nul.**\n${board(g.board)}`); }

    await message.channel.send(board(g.board));
  },
};
