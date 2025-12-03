import pandas as pd
import numpy as np

# Number of rows
num_rows = 100_000

# Sample data pools
genres = ["Action", "Adventure", "RPG", "Strategy", "Shooter", "Simulation", "Sports", "Puzzle", "Racing"]
platforms = ["PC", "PS5", "Xbox Series X", "Switch", "Mobile"]
publishers = ["Ubisoft", "EA", "Activision", "Nintendo", "Sony", "Microsoft", "Square Enix"]
developers = ["Studio A", "Studio B", "Studio C", "Studio D", "Studio E"]

# Generate dataset
df = pd.DataFrame({
    "game_id": np.arange(1, num_rows + 1),
    "title": [f"Game {i}" for i in range(1, num_rows + 1)],
    "genre": np.random.choice(genres, num_rows),
    "platform": np.random.choice(platforms, num_rows),
    "release_year": np.random.randint(1995, 2025, num_rows),
    "publisher": np.random.choice(publishers, num_rows),
    "developer": np.random.choice(developers, num_rows),
    "rating": np.round(np.random.uniform(1, 10, num_rows), 2),
    "price": np.round(np.random.uniform(0, 70, num_rows), 2),
    "players": np.random.randint(1, 20_000_000, num_rows)
})

# Save to CSV
df.to_csv("gaming.csv", index=False)

print("gaming.csv created successfully with 100,000 rows!")