const COLS = 7;
const ROWS = 6;
const EMPTY = "⬛";
const RED = "🔴";
const YELLOW = "🟡";

const games = new Map();

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function boardText(b) {
  const head = "1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣";
  const rows = b.map(row => row.map(c => (c === 1 ? RED : c === 2 ? YELLOW : EMPTY)).join(""));
  return [head, ...rows].join("\n");
}

function drop(b, col, player) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (b[r][col] === 0) {
      b[r][col] = player;
      return r;
    }
  }
  return -1;
}

function wins(b, player) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (b[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        let n = 1;
        for (let k = 1; k < 4; k++) {
          const rr = r + dr * k;
          const cc = c + dc * k;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) break;
          if (b[rr][cc] !== player) break;
          n++;
        }
        if (n >= 4) return true;
      }
    }
  }
  return false;
}

function full(b) {
  return b[0].every(c => c !== 0);
}

function freeCols(b) {
  const out = [];
  for (let c = 0; c < COLS; c++) if (b[0][c] === 0) out.push(c);
  return out;
}

function botMove(b, me, foe) {
  const cols = freeCols(b);
  for (const c of cols) {
    const copy = b.map(r => [...r]);
    drop(copy, c, me);
    if (wins(copy, me)) return c;
  }
  for (const c of cols) {
    const copy = b.map(r => [...r]);
    drop(copy, c, foe);
    if (wins(copy, foe)) return c;
  }
  const order = [3, 2, 4, 1, 5, 0, 6];
  return order.find(c => cols.includes(c)) ?? cols[0];
}

export default {
  name: "connect4",
  description: "Puissance 4 contre le bot",
  aliases: ["puissance4", "p4", "connectfour"],
  usage: "connect4 [1-7|stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const arg = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || arg === "new" || arg === "restart" || arg === "start") {
      g = { board: emptyBoard() };
      games.set(key, g);
      return message.channel.send(
        `> 🔴 **Puissance 4** — tu es 🔴, le bot 🟡.\n${boardText(g.board)}\n> Joue avec \`connect4 <1-7>\`.`
      );
    }

    if (arg === "stop") {
      games.delete(key);
      return message.channel.send("> 🛑 Partie arrêtée.");
    }

    const col = parseInt(arg, 10) - 1;
    if (isNaN(col) || col < 0 || col > 6) return message.channel.send("> ❌ Choisis une colonne entre 1 et 7.");
    if (g.board[0][col] !== 0) return message.channel.send("> ⚠️ Cette colonne est pleine.");

    drop(g.board, col, 1);
    if (wins(g.board, 1)) {
      games.delete(key);
      return message.channel.send(`> 🎉 **Tu gagnes !**\n${boardText(g.board)}`);
    }
    if (full(g.board)) {
      games.delete(key);
      return message.channel.send(`> 🤝 **Match nul.**\n${boardText(g.board)}`);
    }

    const move = botMove(g.board, 2, 1);
    drop(g.board, move, 2);
    if (wins(g.board, 2)) {
      games.delete(key);
      return message.channel.send(`> 🤖 **Le bot gagne.** (colonne ${move + 1})\n${boardText(g.board)}`);
    }
    if (full(g.board)) {
      games.delete(key);
      return message.channel.send(`> 🤝 **Match nul.**\n${boardText(g.board)}`);
    }

    await message.channel.send(boardText(g.board));
  },
};
