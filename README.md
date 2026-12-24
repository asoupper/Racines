# Racines

**Racines** is a 2D grid-based puzzle-platformer featuring **100 rooms across 18 chapters** of increasing difficulty. You guide a small creature across suspended ruins by growing and retracting roots—each root draws water from the stone zone it grows through.

---

## Prerequisites

To run the game locally from GitHub on **macOS** or **Windows**, you only need:

- **Node.js** (**20 LTS** or newer, which includes `npm`)
- **Git** (or downloading the repository ZIP directly from GitHub)

> No API keys or `.env` configuration are required to play locally.

---

## Running on macOS

1. **Install Node.js and Git** (if you don't already have them):
   - Download the macOS **LTS** installer from [nodejs.org](https://nodejs.org/), or install via [Homebrew](https://brew.sh/) in **Terminal**:
     ```bash
     brew install node git
     ```
2. **Clone the repository and enter the project folder**:
   ```bash
   git clone https://github.com/asoupper/Racines.git
   cd Racines
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Start the local development server**:
   ```bash
   npm run dev
   ```
5. **Open the game** in your browser (Safari, Chrome, Firefox, etc.) at:
   ```
   http://localhost:3000
   ```

Press `Ctrl + C` in Terminal to stop the server.

---

## Running on Windows

1. **Install Node.js and Git** (if you don't already have them):
   - Download and install **Node.js LTS** from [nodejs.org](https://nodejs.org/) and **Git for Windows** from [git-scm.com](https://git-scm.com/).
   - Or install both via **PowerShell** using `winget`:
     ```powershell
     winget install OpenJS.NodeJS.LTS
     winget install Git.Git
     ```
   *(Restart PowerShell after installing so `node`, `npm`, and `git` are available in your PATH.)*
2. **Clone the repository and enter the project folder**:
   ```powershell
   git clone https://github.com/asoupper/Racines.git
   cd Racines
   ```
3. **Install dependencies**:
   ```powershell
   npm install
   ```
4. **Start the local development server**:
   ```powershell
   npm run dev
   ```
5. **Open the game** in your browser (Edge, Chrome, Firefox, etc.) at:
   ```
   http://localhost:3000
   ```

Press `Ctrl + C` in PowerShell to stop the server.

---

## Alternative Without Git (GitHub ZIP)

If you prefer not to use Git:

1. On the GitHub repository page, click **Code** → **Download ZIP**.
2. Extract the archive to a folder on your computer.
3. Open **Terminal** (Mac) or **PowerShell** (Windows) inside that folder and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local dev server at `http://localhost:3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run build:single` | Builds the game as one standalone page, `dist/racines.html` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## Controls

| Action | Keyboard |
| :--- | :--- |
| Move creature left / right | `←` / `→` or `A` / `D` |
| Grow targeted root (step-by-step or hold) | `↑` or `W` |
| Retract targeted root (step-by-step or hold) | `↓` or `S` |
| Switch targeted root (within range) | `Tab` or `E` |
| Preview retraction consequences | Hold `Shift` |
| Undo last move | `Backspace`, `U`, `Cmd + Z` (Mac), or `Ctrl + Z` (Windows) |
| Reset current room | `R` |
| Advance to next room (once solved) | `Enter` |

You can also click roots directly on the grid, toggle between **Reduced range** and **Global range**, and open the **Test & Solveur** drawer to verify any room.

---

## Branching Workflow

- `main`: stable release branch.
- `develop`: active integration branch for new chapters, mechanics, and fixes.
- Feature changes branch off `develop` (`feature/<name>`) and merge back into `develop` after review.
