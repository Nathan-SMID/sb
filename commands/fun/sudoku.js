const SIZE = 9;
const EMPTY = "·";

const games = new Map();

function shuffled(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function canPlace(grid, row, col, value) {
  for (let i = 0; i < SIZE; i++) {
    if (grid[row][i] === value) return false;
    if (grid[i][col] === value) return false;
  }
  const br = row - (row % 3);
  const bc = col - (col % 3);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[br + r][bc + c] === value) return false;
    }
  }
  return true;
}

function fill(grid) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] !== 0) continue;
      for (const value of shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
        if (!canPlace(grid, r, c, value)) continue;
        grid[r][c] = value;
        if (fill(grid)) return true;
        grid[r][c] = 0;
      }
      return false;
    }
  }
  return true;
}

function newGame(holes) {
  const solution = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  fill(solution);

  const puzzle = solution.map(row => [...row]);
  let removed = 0;
  while (removed < holes) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    if (puzzle[r][c] === 0) continue;
    puzzle[r][c] = 0;
    removed++;
  }

  return { puzzle, solution, fixed: puzzle.map(row => row.map(v => v !== 0)), errors: 0 };
}

function render(g) {
  const lines = g.puzzle.map((row, r) =>
    row
      .map((v, c) => (v === 0 ? EMPTY : g.fixed[r][c] ? String(v) : `**${v}**`))
      .join(" ")
  );

  const remaining = g.puzzle.flat().filter(v => v === 0).length;
  return (
    `> 🔢 **Sudoku** — ${remaining} case(s) restante(s), ${g.errors} erreur(s)\n` +
    "```\n" + lines.join("\n") + "\n```\n" +
    `> \`sudoku <ligne> <col> <1-9>\` • \`sudoku new\` • \`sudoku stop\`\n` +
    `> Gras = valeur jouée, normal = indice de départ.`
  );
}

export default {
  name: "sudoku",
  description: "Sudoku 9x9 généré aléatoirement",
  aliases: ["sudoku9"],
  usage: "sudoku [ligne col valeur | new | stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const a0 = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || a0 === "new" || a0 === "start" || a0 === "restart") {
      g = newGame(45);
      games.set(key, g);
      return message.channel.send(render(g));
    }

    if (a0 === "stop") {
      games.delete(key);
      return message.channel.send("> 🛑 Sudoku abandonné.");
    }

    const row = parseInt(args[0], 10) - 1;
    const col = parseInt(args[1], 10) - 1;
    const value = parseInt(args[2], 10);

    if ([row, col, value].some(n => isNaN(n)) || row < 0 || row >= SIZE || col < 0 || col >= SIZE || value < 1 || value > 9) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}sudoku <ligne 1-9> <colonne 1-9> <valeur 1-9>\``
      );
    }

    if (g.fixed[row][col]) {
      return message.channel.send("> ⚠️ Cette case est un indice de départ, elle ne peut pas être modifiée.");
    }

    if (value !== g.solution[row][col]) {
      g.errors++;
      return message.channel.send(`> ❌ **${value}** ne va pas en (${row + 1}, ${col + 1}). Erreurs : ${g.errors}.`);
    }

    g.puzzle[row][col] = value;

    const remaining = g.puzzle.flat().filter(v => v === 0).length;
    if (remaining === 0) {
      games.delete(key);
      return message.channel.send(`> 🏆 **Sudoku résolu !** ${g.errors} erreur(s).\n${render(g)}`);
    }

    await message.channel.send(render(g));
  },
};
