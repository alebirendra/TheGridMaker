# TheGridMaker

**Privacy-first, 100% browser-based grid overlay, reference study, and image-splitting studio for artists, illustrators, muralists, art teachers, and content creators.**

Every image upload, filter, grid calculation, poster tile split, and PDF/PNG/ZIP export executes locally inside your browser using HTML5 Canvas, `jsPDF`, and `JSZip`—zero bytes are uploaded to any server.

---

## Features

- **Core Grid Editor (`src/components/CoreEditor.tsx`)**
  - Custom rows/columns (`2×2` to `40×40`), presets (`3×3` through `16×16`), color swatches + custom picker, line thickness, opacity, diagonal cell crosses, and center crosshairs.
  - **Lock Square Cells (1:1 Ratio):** Automatically calculates row count from columns and cropped/rotated dimensions so grid squares stay 1:1.
  - **A1 Cell Coordinate Labels** (`A1`, `B1`, …), drag-and-drop local image upload, blank printable grid paper PDF, undo/redo history, and saved grid presets (`localStorage`).
- **Interactive Cell Spotlight & Progress Tracker (`src/components/CellSpotlightLoupe.tsx`)**
  - Click any square or toggle **Cell Focus** to isolate one cell at a time with a magnified **2×2 Sub-Grid** loupe, keyboard arrow navigation (`ArrowLeft`/`Right`/`Up`/`Down`, `Esc`), and per-artwork completed cell tracking.
- **Artist Reference Studio (`Study` Tab)**
  - One-click presets (**Charcoal Value B&W**, **4-Step Notan Study**, **Squint Massing Blur**), grayscale toggle, value invert, **Value Posterizer (2–8 Notan tones)**, **Squint Blur (`0–10px`)**, contrast, and brightness sliders.
- **Crop & Transform**
  - 90° rotation, horizontal/vertical flips, ±15° horizon straighten, working aspect-ratio crop presets (`free`, `1:1`, `4:5`, `3:4`, `2:3`, `16:9`), and **Crop Frame Position** pan slider.
- **Pro & Creative Tools**
  - **Poster Splitter (`PosterSplitterModal.tsx`):** Multi-sheet printable PDF poster tiling with overlap/margins.
  - **Instagram Splitter (`InstagramSplitterModal.tsx`):** 3×1, 3×2, 3×3, and carousel slice ZIP exports.
  - **Paint-by-Number (`PaintByNumberModal.tsx`) & Coloring Page (`ColoringPageModal.tsx`):** Quantized color-key and Sobel line-art generators.
  - **Perspective 3D (`PerspectiveGridModal.tsx`) & Mural Scale Calculator (`MuralCalculatorModal.tsx`)**
  - **Worksheet Library (`WorksheetLibraryModal.tsx`) & 30-Day Drawing Challenge (`ChallengeTrackerModal.tsx` / `ChallengeView.tsx`)**

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Client Processing:** HTML5 2D Canvas, `jsPDF`, `jszip`
- **Streamlit Wrapper:** Python 3.11 + Streamlit (`streamlit_app.py`) serving a self-contained Vite bundle (`streamlit_dist/`)

---

## Project Structure

```text
.
├── index.html                  # HTML entry point & metadata
├── package.json                # Node scripts & dependencies
├── vite.config.ts              # Standard Vite web config
├── vite.streamlit.config.ts    # Single-chunk Vite build config for Streamlit
├── streamlit_app.py            # Streamlit entrypoint (renders self-contained bundle)
├── requirements.txt            # Python dependencies for Streamlit Cloud
├── packages.txt                # System packages (nodejs, npm) for Streamlit Cloud
├── runtime.txt                 # Python version pin for Streamlit Cloud
├── .streamlit/
│   └── config.toml             # Streamlit server & light theme configuration
├── streamlit_dist/             # Pre-built self-contained bundle for Streamlit Cloud
└── src/
    ├── App.tsx                 # Top-level app shell & modal orchestration
    ├── types/index.ts          # Shared TypeScript interfaces
    ├── utils/
    │   ├── gridCalculations.ts # Pure grid, crop, Notan & mural math
    │   ├── gridCalculations.test.ts # node:test unit tests
    │   ├── imageProcessing.ts  # Canvas rendering, filters, spotlight & loupe
    │   └── sampleImages.ts     # Bundled sample study images
    └── components/             # CoreEditor, CellSpotlightLoupe, and tool modals
```

---

## Local Web Development (Node.js)

Requires **Node.js 20.19+** (or 22+).

```bash
# Install dependencies
npm install

# Start Vite dev server on http://localhost:3000
npm run dev

# Type-check & run unit tests
npm run lint
npx tsx --test src/utils/gridCalculations.test.ts

# Build standard web production output (dist/)
npm run build
```

---

## Running & Publishing on Streamlit

### Run Locally with Streamlit

```bash
# 1. Install Python dependencies
pip install -r requirements.txt

# 2. (Optional, if modifying React source) Rebuild the self-contained Streamlit bundle
npm install
npm run build:streamlit

# 3. Launch Streamlit
streamlit run streamlit_app.py
```

### Deploy to Streamlit Community Cloud

The repository includes all files required for [Streamlit Community Cloud](https://share.streamlit.io/):

- `streamlit_app.py` — main app file to select during deployment
- `requirements.txt` — installs `streamlit>=1.38.0`
- `runtime.txt` — pins `python-3.11`
- `packages.txt` — installs `nodejs` and `npm` if a fresh build is needed
- `.streamlit/config.toml` — configures headless mode and studio theme
- `streamlit_dist/` — pre-built single-chunk bundle so Streamlit Community Cloud launches immediately

**Steps to publish:**
1. Push this repository to GitHub (make sure `streamlit_dist/` is included, or keep `packages.txt` so Streamlit Cloud can run `npm run build:streamlit`).
2. Open [share.streamlit.io](https://share.streamlit.io/) and click **New app**.
3. Select your GitHub repository, branch, and set **Main file path** to `streamlit_app.py`.
4. Click **Deploy**.
