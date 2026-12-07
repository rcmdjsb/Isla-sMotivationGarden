# Isla's Cat Clearing

A walkable 3D sunlit reading meadow designed to motivate Isla to read.

## Features
- **3D Meadow Exploration**: Walk around Isla's sunlit meadow using **WASD / Arrow keys** or by **clicking anywhere on the grass**, and drag to look around.
- **Momma Aurelia & Her Golden Harp**: Walk up to the wise old Momma Cat in the center of the clearing to hear gentle harp music, learn research-backed facts about why reading is a superpower, and hear her promise that every book Isla finishes calls a brand-new cat into her clearing.
- **Unique 3D Cats for Every Book**: Log any finished book to summon a unique procedural 3D cat with its own coat pattern, eye color, accessory, and personality.
- **Click Any Cat**: Inspect any cat in the clearing to see its name, the book Isla read, her rating & favorite memory, and pet the cat.
- **Saved Automatically**: Cats persist automatically via `localStorage` (works on static hosts like GitHub Pages) and also sync to `cats_data.json` when running locally with `server.py`.

## Running Locally
Double-click **`Open Isla's Cat Clearing.command`** on macOS, or run:

```bash
python3 server.py
```

Then open [http://127.0.0.1:8742/](http://127.0.0.1:8742/) in your browser.
