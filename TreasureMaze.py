import numpy as np

# 0 = left, 1 = up, 2 = right, 3 = down (row change, column change)
MOVES = {0: (0, -1), 1: (-1, 0), 2: (0, 1), 3: (1, 0)}

STEP_REWARD = -0.04
BLOCKED_REWARD = -0.5
TREASURE_REWARD = 1.0


class TreasureMaze:
    def __init__(self, maze):
        self.maze = np.array(maze)
        rows, cols = self.maze.shape
        self.treasure = (rows - 1, cols - 1)
        self.max_steps = self.maze.size
        self.free_cells = [
            (row, col)
            for row in range(rows)
            for col in range(cols)
            if self.is_open(row, col) and (row, col) != self.treasure
        ]
        self.reset((0, 0))

    def is_open(self, row, col):
        rows, cols = self.maze.shape
        return 0 <= row < rows and 0 <= col < cols and self.maze[row, col] == 1

    def reset(self, pirate_cell):
        self.pirate = pirate_cell
        self.visited = [pirate_cell]
        self.steps = 0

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

    # The maze as one row of numbers, with the pirate marked as 0.5
    def observe(self):
        canvas = self.maze.copy()
        canvas[self.pirate] = 0.5
        return canvas.reshape(1, -1)
