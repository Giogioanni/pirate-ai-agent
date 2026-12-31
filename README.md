# Pirate AI

A pirate that learns to find treasure in random mazes by trial and error. These are mazes it had never seen before:

[![The pirate finding treasure in three mazes](images/demo.gif)](https://giogioanni.github.io/pirate-ai-agent/)

**[Watch it play in your browser](https://giogioanni.github.io/pirate-ai-agent/)**. You can add islands to block it and see what it thinks of each move.

This started as a class project where the pirate only had one maze, and it only won about 25% of its games. I came back to it because I learned more about agents and wanted to make this one smarter. Now the walls, treasure and starting spot are random every game.

In the last run it won 1,000 out of 1,000 new mazes, starting from the farthest spot each time, and took the shortest path in all of them.

## How it learns

Every step costs 0.04 points, hitting a wall costs 0.5, and finding the treasure gives it 1. It figures out which move is worth the most from that (deep Q-learning). It saves its past moves and trains on random ones, and 10% of the time it makes a random move so it keeps trying new paths.

My first model looked at the whole maze at once, so it just memorized it. This one learns one small rule for scoring the cell next to it and uses it everywhere, over and over, so the scores spread out from the treasure. It only has 193 weights and trained on 200 mazes in about 4 minutes.

![Wins on new mazes while training](images/win_rate.png)

It's made for 8x8 mazes. I tried 16x16 without retraining and it was hit or miss, one run won almost all of them and another won none.

## Try it yourself

```bash
git clone https://github.com/Giogioanni/pirate-ai-agent.git
cd pirate-ai-agent
pip install -r requirements.txt
jupyter notebook pirate_ai.ipynb
```

Then click Run > Run All Cells. Tested with Python 3.13. The maze rules are in `TreasureMaze.py`, and everything about the model is in the notebook.
