const $ = id => document.getElementById(id);
const board = $('board');
let games = [], index = -1, game, mind, playing = true, showMind = false, solved = 0, timer;

board.innerHTML = '<svg id="trail" viewBox="0 0 80 80"><polyline/></svg><div id="cells"></div><div id="gold"></div><div id="pirate"></div>';
const cells = Array.from({ length: 64 }, (_, i) => {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.onclick = () => toggleWall(Math.floor(i / 8), i % 8);
  $('cells').append(cell);
  return cell;
});
$('pirate').innerHTML = $('pirate-art').innerHTML;
$('gold').innerHTML = $('gold-art').innerHTML;

const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const place = (el, [r, c]) => { el.style.transform = `translate(${c * 100}%, ${r * 100}%)`; };

// Each map keeps every move, so it can be played back
const now = () => game.moves[game.at];
const found = () => same(now().pirate, game.treasure);

function newMaze() {
  const { maze, treasure, pirate } = randomMaze();
  games.push({ treasure, moves: [{ maze, pirate }], at: 0, won: false });
  if (games.length > 20) games.shift();
  index = games.length - 1;
  game = games[index];
  draw();
  if (playing) queue(500);
}

function openMap(i) {
  index = i;
  game = games[i];
}

function toggleWall(r, c) {
  const { maze, pirate } = now();
  if (same([r, c], pirate) || same([r, c], game.treasure)) return;
  const changed = maze.map(row => [...row]);
  changed[r][c] = changed[r][c] ? 0 : 1;
  game.moves = [...game.moves.slice(0, game.at), { maze: changed, pirate }];
  draw();
  if (playing) queue();
}

function forward() {
  if (game.at < game.moves.length - 1) {
    game.at++;
  } else if (found() || game.at >= 64) {
    if (index === games.length - 1) return newMaze();
    openMap(index + 1);
    game.at = 0;
  } else {
    const { maze, pirate: [r, c] } = now();
    if (distances(maze, game.treasure)[r][c] < 0) return;
    const s = mind.scores[r][c];
    const [dr, dc] = MOVES[s.indexOf(Math.max(...s))];
    game.moves.push({ maze, pirate: isOpen(maze, r + dr, c + dc) ? [r + dr, c + dc] : [r, c] });
    game.at++;
    if (found() && !game.won) {
      game.won = true;
      solved++;
    }
  }
  draw();
  if (playing) queue(found() ? 1600 : 0);
}

function back() {
  pause();
  if (game.at > 0) {
    game.at--;
  } else if (index > 0) {
    openMap(index - 1);
    game.at = game.moves.length - 1;
  }
  draw();
}

function pause() {
  playing = false;
  clearTimeout(timer);
}

function status() {
  const { maze, pirate: [r, c] } = now();
  if (found()) return 'Found the treasure!';
  if (distances(maze, game.treasure)[r][c] < 0) return 'No way through. Move an island.';
  if (game.at >= 64) return 'Ran out of steps';
  if (game.at < game.moves.length - 1) return 'Looking back';
  return 'Looking for treasure';
}

const queue = ms => { clearTimeout(timer); timer = setTimeout(forward, ms || 900 - $('speed').value * 8); };

function draw() {
  const { maze, pirate } = now();
  mind = think(maze, game.treasure);
  const flat = mind.best.flat().filter((_, i) => maze[Math.floor(i / 8)][i % 8]);
  const low = Math.min(...flat), high = Math.max(...flat);
  cells.forEach((cell, i) => {
    const r = Math.floor(i / 8), c = i % 8, open = maze[r][c] === 1;
    cell.className = open ? 'open' : 'wall';
    cell.setAttribute('aria-label', `${open ? 'Open' : 'Wall'}, row ${r + 1}, column ${c + 1}`);
    cell.style.setProperty('--heat', open && showMind ? ((mind.best[r][c] - low) / (high - low || 1)).toFixed(3) : 0);
  });
  board.classList.toggle('mind', showMind);
  place($('pirate'), pirate);
  place($('gold'), game.treasure);
  $('trail').firstChild.setAttribute('points', game.moves.slice(0, game.at + 1).map(({ pirate: [r, c] }) => `${c * 10 + 5},${r * 10 + 5}`).join(' '));
  $('steps').textContent = game.at;
  $('status').textContent = status();
  $('back').disabled = game.at === 0 && index === 0;
  $('solved').textContent = solved;
  $('play').textContent = playing ? 'Pause' : 'Play';
  $('think').setAttribute('aria-pressed', showMind);
  const s = mind.scores[pirate[0]][pirate[1]], top = s.indexOf(Math.max(...s));
  document.querySelectorAll('[data-move]').forEach(el => {
    const v = s[el.dataset.move];
    el.querySelector('b').textContent = v.toFixed(2);
    el.classList.toggle('top', +el.dataset.move === top);
    el.style.setProperty('--v', Math.max(0.03, Math.min(1, (v + 1.5) / 2.5)));
  });
}

$('new').onclick = newMaze;
$('back').onclick = back;
$('next').onclick = () => { pause(); forward(); draw(); };
$('play').onclick = () => {
  if (playing) pause();
  else { playing = true; queue(100); }
  draw();
};
$('think').onclick = () => { showMind = !showMind; draw(); };
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowLeft') back();
  if (e.key === 'ArrowRight') $('next').click();
});
newMaze();
