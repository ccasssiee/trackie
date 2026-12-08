# Trackie

Personal tracker (v1) for restaurants & cafes, books, movies & TV, and places/things to do.
Each entry is either **backlog** (want to go/read/watch) or **done**, and each category has its own rating style.
Search-as-you-type prefill uses free, key-less APIs: Open Library, TVMaze, iTunes Search, OpenStreetMap Nominatim.
Data is stored in your browser (localStorage) for now.

```
npm install
npm run dev
```

## Roadmap
- Friends layer (see where friends have been, what they thought)
- Shared bucket list matched by how many people want the same thing
- Sync/backend (replace localStorage in `src/storage.ts`)
