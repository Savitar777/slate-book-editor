# Slate

**All-in-one book writing and formatting studio.**

Write, format, and export professional print books and eBooks — all in your browser, offline-first.

## Features

### MVP (Phase 1)
- ✅ Create and manage manuscripts
- ✅ Rich text editor with chapters and scene breaks
- ✅ Drag-and-drop chapter reordering
- ✅ 5 built-in theme presets
- ✅ Theme customization (typography, paragraphs, scene breaks)
- ✅ Print preview (paged view)
- ✅ eBook preview (reflow view)
- ✅ EPUB 3 export
- ✅ PDF export (via browser print)
- ✅ Offline-first with IndexedDB storage
- ✅ PWA support (installable)

### Coming Soon (Phase 2)
- DOCX import
- Full theme system (headers/footers, drop caps, TOC controls)
- Per-chapter style overrides
- Better PDF pagination (Paged.js)

### Future (Phase 3)
- Collaboration (roles, comments, suggestions)
- Cloud sync
- Sharing and invites

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Editor:** TipTap
- **State:** Zustand
- **Storage:** IndexedDB (via idb)
- **Export:** JSZip (EPUB), Browser Print (PDF)
- **Drag & Drop:** dnd-kit

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── books/              # Library page
│   └── studio/[bookId]/    # Editor studio
│       ├── write/          # Draft (editor)
│       ├── theme/          # Weave (theme editor)
│       ├── preview/        # Proof (preview)
│       └── export/         # Ship (export)
├── components/
│   └── editor/             # TipTap editor components
├── domain/                 # Types and business logic
├── persistence/            # IndexedDB layer
├── serializers/            # Block <-> TipTap/HTML conversion
├── services/               # Export services (EPUB/PDF)
├── store/                  # Zustand state management
└── lib/                    # Utilities
```

## Data Model

Slate uses an internal **Block Document Model** as the source of truth (not HTML):

- `BlockDoc` → contains `Block[]`
- `Block` → `paragraph` | `heading` | `sceneBreak` | `image`
- Inline content uses `InlineSpan[]` with optional marks (bold, italic, link)

Serializers convert between:
- BlockDoc ↔ TipTap JSON (for editing)
- BlockDoc → EPUB XHTML (for export)
- BlockDoc → Print HTML (for preview/PDF)

## Offline Support

Slate is a PWA with full offline support:
- All data stored in IndexedDB
- Service worker caches app shell
- Works without internet connection

## Export

### EPUB
- Valid EPUB 3 package
- Reflowable text
- Auto-generated navigation
- Embedded theme styles

### PDF
- Uses browser's print-to-PDF
- 6" × 9" trim size (standard paperback)
- Chapter page breaks

## License

MIT
