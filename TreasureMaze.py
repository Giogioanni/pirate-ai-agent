from collections import deque

import numpy as np

# 0 = left, 1 = up, 2 = right, 3 = down (row change, column change)
MOVES = {0: (0, -1), 1: (-1, 0), 2: (0, 1), 3: (1, 0)}

STEP_REWARD = -0.04
BLOCKED_REWARD = -0.5
TREASURE_REWARD = 1.0


class TreasureMaze:
    def __init__(self, maze, treasure):
        self.maze = np.array(maze)
        self.treasure = treasure
        self.max_steps = self.maze.size
        self.distances = self.find_distances()
        self.free_cells = [cell for cell in self.distances if cell != treasure]
        self.reset(self.free_cells[0] if self.free_cells else treasure)

    def is_open(self, row, col):
        rows, cols = self.maze.shape
        return 0 <= row < rows and 0 <= col < cols and self.maze[row, col] == 1

    # Fewest steps to the treasure from every cell that can reach it.
    # Only used to pick starting cells and check results, the pirate never sees it.
    def find_distances(self):
        distances = {self.treasure: 0}
        queue = deque([self.treasure])
        while queue:
            row, col = queue.popleft()
            for dr, dc in MOVES.values():
                cell = (row + dr, col + dc)
                if self.is_open(*cell) and cell not in distances:
                    distances[cell] = distances[(row, col)] + 1
                    queue.append(cell)
        return distances

    def reset(self, pirate_cell):
        self.pirate = pirate_cell
        self.visited = [pirate_cell]
        self.steps = 0

    # Start as far from the treasure as possible
    def start_far(self):
        self.reset(max(self.free_cells, key=self.distances.get))

    def valid_actions(self, cell=None):
        row, col = cell or self.pirate
        return [a for a, (dr, dc) in MOVES.items() if self.is_open(row + dr, col + dc)]

    def act(self, action):
        self.steps += 1

        if action in self.valid_actions():
            dr, dc = MOVES[action]
            self.pirate = (self.pirate[0] + dr, self.pirate[1] + dc)
            self.visited.append(self.pirate)
            reward = STEP_REWARD
        else:
            reward = BLOCKED_REWARD

        if self.pirate == self.treasure:
            return self.observe(), TREASURE_REWARD, 'win'
        if self.steps >= self.max_steps:
            return self.observe(), reward, 'lose'
        return self.observe(), reward, 'not_over'

    # Three layers: open cells, the treasure, the pirate
    def observe(self):
        layers = np.zeros((1, *self.maze.shape, 3))
        layers[0, :, :, 0] = self.maze
        layers[0, self.treasure[0], self.treasure[1], 1] = 1
        layers[0, self.pirate[0], self.pirate[1], 2] = 1
        return layers


# Random walls, treasure and pirate. Tries again if too much of the maze is blocked off.
def random_maze(size=8):
    while True:
        walls = np.random.uniform(0.2, 0.4)
        maze = (np.random.rand(size, size) > walls).astype(float)
        open_cells = [(int(row), int(col)) for row, col in np.argwhere(maze == 1)]
        treasure = open_cells[np.random.randint(len(open_cells))]
        qmaze = TreasureMaze(maze, treasure)
        if len(qmaze.free_cells) >= size * size // 3:
            qmaze.reset(qmaze.free_cells[np.random.randint(len(qmaze.free_cells))])
            return qmaze
