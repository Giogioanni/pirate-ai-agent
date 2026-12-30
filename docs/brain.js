const SIZE = 8;
const ROUNDS = 30;
const MOVES = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const [W1, B1, W2, B2] = WEIGHTS;

const isOpen = (maze, r, c) => r >= 0 && c >= 0 && r < SIZE && c < SIZE && maze[r][c] === 1;

// The learned rule: score one neighbor square
function rule(open, treasure, best, here) {
  let score = B2[0];
  for (let i = 0; i < B1.length; i++) {
    const h = open * W1[0][i] + treasure * W1[1][i] + best * W1[2][i] + here * W1[3][i] + B1[i];
    if (h > 0) score += h * W2[i][0];
  }
  return score;
}

// Repeat the rule so the scores spread out from the treasure
function think(maze, treasure) {
  let best = maze.map(row => row.map(() => 0));
  let scores;
  for (let n = 0; n < ROUNDS; n++) {
    scores = maze.map((row, r) => row.map((_, c) => MOVES.map(([dr, dc]) => {
      const y = r + dr, x = c + dc;
      const inside = y >= 0 && x >= 0 && y < SIZE && x < SIZE;
      return rule(inside ? maze[y][x] : 0, y === treasure[0] && x === treasure[1] ? 1 : 0, inside ? best[y][x] : 0, best[r][c]);
    })));
    best = scores.map(row => row.map(s => Math.max(...s)));
  }
  return { scores, best };
}

function distances(maze, treasure) {
  const dist = maze.map(row => row.map(() => -1));
  dist[treasure[0]][treasure[1]] = 0;
  const queue = [treasure];
  while (queue.length) {
    const [r, c] = queue.shift();
    for (const [dr, dc] of MOVES) {
      if (isOpen(maze, r + dr, c + dc) && dist[r + dr][c + dc] < 0) {
        dist[r + dr][c + dc] = dist[r][c] + 1;
        queue.push([r + dr, c + dc]);
      }
    }
  }
  return dist;
}

const pick = list => list[Math.floor(Math.random() * list.length)];

function randomMaze() {
  while (true) {
    const walls = 0.2 + Math.random() * 0.2;
    const maze = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => Math.random() > walls ? 1 : 0));
    const open = [];
    maze.forEach((row, r) => row.forEach((v, c) => v && open.push([r, c])));
    const treasure = pick(open);
    const dist = distances(maze, treasure);
    const reach = open.filter(([r, c]) => dist[r][c] > 0);
    if (reach.length < 21) continue;
    const far = Math.max(...reach.map(([r, c]) => dist[r][c]));
    if (far < 8) continue;
    return { maze, treasure, pirate: pick(reach.filter(([r, c]) => dist[r][c] === far)), far };
  }
}
