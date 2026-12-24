# Pirate AI

A pirate that learns to find treasure in a maze. Nobody tells it the way, it figures it out by trial and error.

![The pirate walking to the treasure](images/pirate.gif)

This started as a class project. The first version only won about 25% of its games. I came back to it because I learned more about agents and wanted to make this one smarter. Now it can reach the treasure from any open square.

## How it works

Every move gets a score:

- normal step: -0.04
- walking into a wall: -0.5
- finding the treasure: +1

A small neural network learns which move scores best from each square (deep Q-learning). It saves past moves and trains on random ones, and it makes a random move 10% of the time so it keeps trying new paths.

The last run took 1,127 games, a little under 3 minutes. It's different every time.

![Win rate while training](images/win_rate.png)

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
- `TreasureMaze.py` - the maze and its rules
- `GameExperience.py` - stores past moves for training

## What I changed

- Wrote the maze and memory files, which were missing from the repo
- Updated it for the current version of Keras
- Sped up training, the old version ran for over 40 minutes and never solved it
- Games end after 64 steps, so bad ones don't drag on
