# wwmessenger

Frontend-first messenger project scaffold. Application behavior is intentionally unimplemented.

## Structure

- `frontend/`: React, TypeScript, and Vite application.
- `frontend/src/app/`: app-level composition, starting with `App.tsx`.
- `frontend/src/features/`: feature modules to add as user flows take shape.
- `frontend/src/services/`: frontend API clients.
- `frontend/src/store/`: shared client state, if needed.
- `src/`: Rust API crate entry point.

## Roadmap

1. Start in `frontend/src/app/App.tsx` and build the first screen in small components.
2. Move coherent UI flows into `frontend/src/features/` as the design settles.
3. Add API clients under `frontend/src/services/` and introduce shared state only when needed.
4. Define request and response types, then implement the matching Axum routes in the Rust crate.
5. Connect the frontend to the API and add tests for the contracts and core flows.

## Commands

Frontend, from `frontend/`:

```sh
npm install
npm run dev
npm run build
```

Backend, from the project root:

```sh
cargo run
cargo test
```# wwmessenger
# wwmessenger
