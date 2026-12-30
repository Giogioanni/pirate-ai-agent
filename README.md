# Pirate AI

A pirate that learns to find treasure in random mazes by trial and error. These are mazes it had never seen before:

[![The pirate finding treasure in three mazes](images/demo.gif)](https://giogioanni.github.io/pirate-ai-agent/)

**[Watch it play in your browser](https://giogioanni.github.io/pirate-ai-agent/)**. You can add islands to block it and see what it thinks of each move.

This started as a class project where the pirate only had one maze, and it only won about 25% of its games. I came back to it because I learned more about agents and wanted to make this one smarter. Now the walls, treasure and starting spot are random every game.

In the last run it won 1,000 out of 1,000 new mazes, starting from the farthest spot each time, and took the shortest path in all of them.

## How it works

Every move gets a score:

- normal step: -0.04
- walking into a wall: -0.5
- finding the treasure: +1

The pirate learns which move scores best (deep Q-learning). It saves past moves and trains on random ones, and it makes a random move 10% of the time so it keeps trying new paths.

The first model looked at the whole maze at once, so it just memorized it. This one learns one small rule for scoring a neighbor cell and uses it everywhere, over and over, so the scores spread out from the treasure. The idea is similar to a value iteration network. It only has 193 weights.

It trained on 200 mazes in about 4 minutes. It's different every time.

![Wins on new mazes while training](images/win_rate.png)

## Limits

It's made for 8x8 mazes. I tried 16x16 without retraining and it was hit or miss, one run won almost all of them and another won none.

## Run it

```bash
git clone https://github.com/Giogioanni/pirate-ai-agent.git
cd pirate-ai-agent
pip install -r requirements.txt
jupyter notebook pirate_ai.ipynb
```

Then click Run > Run All Cells. Tested with Python 3.13.

## Files

- `pirate_ai.ipynb` - the model, training and results
- `TreasureMaze.py` - the rules and the random mazes
- `GameExperience.py` - stores past moves for training
- `docs/` - the page where you can watch it play
