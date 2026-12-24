import random
from collections import deque

import keras
import numpy as np


class GameExperience:
    def __init__(self, model, max_memory=1000, discount=0.95):
        self.model = model
        self.discount = discount
        # a copy that updates slower, so the targets don't change on every move
        self.target_model = keras.models.clone_model(model)
        self.update_target()
        self.memory = deque(maxlen=max_memory)  # drops the oldest move when full

    def update_target(self):
        self.target_model.set_weights(self.model.get_weights())

    # episode = [envstate, action, reward, next_envstate, game_over]
    def remember(self, episode):
        self.memory.append(episode)

    def predict(self, envstate):
        return np.array(self.model.predict_on_batch(envstate))

    def get_data(self, data_size=32):
        batch = random.sample(self.memory, min(data_size, len(self.memory)))
        inputs = np.vstack([episode[0] for episode in batch])
        next_states = np.vstack([episode[3] for episode in batch])

        targets = self.predict(inputs)
        best_next = self.target_model.predict_on_batch(next_states).max(axis=1)

        for i, (_, action, reward, _, game_over) in enumerate(batch):
            targets[i, action] = reward
            if not game_over:
                targets[i, action] += self.discount * best_next[i]
        return inputs, targets
