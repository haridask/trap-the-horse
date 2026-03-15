# Trap The Horse

Trap The Horse is a two-player strategy game played on an 8x8 board. Each player controls a horse that moves like a knight in chess. White starts in the top-left corner and black starts in the bottom-right corner.

After a horse moves, the square it left becomes blocked and cannot be used again. The goal is to trap the other player so they have no valid moves left on their turn.

## How To Play

1. White moves first.
2. On each turn, move your horse in an L-shape, just like a knight in chess.
3. The square you moved from is marked with a red `x` and becomes unusable for both players.
4. You cannot move onto blocked squares.
5. You cannot move onto the other player's current square.
6. If a player has no valid moves left at the start of their turn, that player loses.

## Running The Project

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Tech Stack

- React
- TypeScript
- Vite
- Tabler Icons

## Note

This project was also done as a way of trying out Codex from ChatGPT.
