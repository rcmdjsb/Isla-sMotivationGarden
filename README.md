# Isla's Cat Clearing

A walkable 3D sunlit reading meadow designed to motivate Isla to read.

## Features
- **3D Meadow Exploration**: Walk around Isla's sunlit meadow using **WASD / Arrow keys** or by **clicking anywhere on the grass**, and drag to look around.
- **Momma Aurelia & Her Golden Harp**: Walk up to the wise old Momma Cat in the center of the clearing to hear gentle harp music, learn research-backed facts about why reading is a superpower, and hear her promise that every book Isla finishes calls a brand-new cat into her clearing.
- **Unique 3D Cats for Every Book**: Log any finished book to summon a unique procedural 3D cat with its own coat pattern, eye color, accessory, and personality.
- **Click Any Cat**: Inspect any cat in the clearing to see its name, the book Isla read, her rating & favorite memory, and pet the cat.
- **Saved Automatically + Cross-Device Cloud Sync**: Saves locally (`localStorage`, `IndexedDB`, and `cats_data.json` when running locally) and supports live cross-device **Google Sign-In + Firebase Firestore** sync across iPad, Mac, Chromebook, and phone.

## Cross-Device Cloud Sync (Google Sign-In)
1. Create a free Firebase project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Firestore Database** (Standard, production mode) and paste the contents of `firestore.rules` into **Firestore Database → Rules**.
3. Enable **Authentication → Sign-in method → Google**, and add your site hostname (e.g. `rcmdjsb.github.io`, `127.0.0.1`) under **Authentication → Settings → Authorized domains**.
4. Register a **Web (`</>`)** app in **Project settings**, copy `firebaseConfig`, and paste it into `js/firebaseConfig.js` (or directly in the app's **☁️ Sync** dialog).

## Running Locally
Double-click **`Open Isla's Cat Clearing.command`** on macOS, or run:

```bash
python3 server.py
```

Then open [http://127.0.0.1:8742/](http://127.0.0.1:8742/) in your browser.
