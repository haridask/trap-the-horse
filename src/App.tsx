import React from 'react'
import { IconChessKnightFilled } from '@tabler/icons-react'
import './App.css'

type Player = 'white' | 'black'

type Position = {
  row: number
  col: number
}

const BOARD_SIZE = 8
const KNIGHT_OFFSETS = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
]

const STARTING_POSITIONS: Record<Player, Position> = {
  white: { row: 0, col: 0 },
  black: { row: 7, col: 7 },
}

const PLAYER_LABELS: Record<Player, string> = {
  white: 'White',
  black: 'Black',
}

function keyForCell(row: number, col: number) {
  return `${row}-${col}`
}

function isInsideBoard(row: number, col: number) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE
}

function getValidMoves(
  player: Player,
  positions: Record<Player, Position>,
  blockedCells: Set<string>,
) {
  const currentPosition = positions[player]
  const opponent = player === 'white' ? 'black' : 'white'
  const opponentKey = keyForCell(positions[opponent].row, positions[opponent].col)

  return KNIGHT_OFFSETS.map(([rowOffset, colOffset]) => ({
    row: currentPosition.row + rowOffset,
    col: currentPosition.col + colOffset,
  })).filter(({ row, col }) => {
    if (!isInsideBoard(row, col)) {
      return false
    }

    const cellKey = keyForCell(row, col)
    return !blockedCells.has(cellKey) && cellKey !== opponentKey
  })
}

function HorseIcon({ player }: { player: Player }) {
  return (
    <IconChessKnightFilled
      className={`horse-svg ${player}`}
      size={40}
      stroke={1.75}
      aria-hidden="true"
      focusable="false"
    />
  )
}

function App() {
  const [positions, setPositions] =
    React.useState<Record<Player, Position>>(STARTING_POSITIONS)
  const [blockedCells, setBlockedCells] = React.useState<Set<string>>(new Set())
  const [currentPlayer, setCurrentPlayer] = React.useState<Player>('white')
  const [winner, setWinner] = React.useState<Player | null>(null)

  const validMoves = React.useMemo(
    () => getValidMoves(currentPlayer, positions, blockedCells),
    [blockedCells, currentPlayer, positions],
  )

  const validMoveKeys = React.useMemo(
    () => new Set(validMoves.map(({ row, col }) => keyForCell(row, col))),
    [validMoves],
  )

  function resetGame() {
    setPositions(STARTING_POSITIONS)
    setBlockedCells(new Set())
    setCurrentPlayer('white')
    setWinner(null)
  }

  function handleCellClick(row: number, col: number) {
    const targetKey = keyForCell(row, col)

    if (winner || !validMoveKeys.has(targetKey)) {
      return
    }

    const previousPosition = positions[currentPlayer]
    const nextPositions = {
      ...positions,
      [currentPlayer]: { row, col },
    }
    const nextBlockedCells = new Set(blockedCells)
    nextBlockedCells.add(keyForCell(previousPosition.row, previousPosition.col))

    const nextPlayer = currentPlayer === 'white' ? 'black' : 'white'
    const nextPlayerMoves = getValidMoves(nextPlayer, nextPositions, nextBlockedCells)

    setPositions(nextPositions)
    setBlockedCells(nextBlockedCells)

    if (nextPlayerMoves.length === 0) {
      setWinner(currentPlayer)
      return
    }

    setCurrentPlayer(nextPlayer)
  }

  return (
    <main className="app-shell">
      <section className="game-panel">
        <div className="play-area">
          <aside className="left-rail">
            <div className="panel-copy">
              <p className="eyebrow">Trap The Horse</p>
              <h1>Knight moves only. Every step burns the bridge behind you.</h1>
              <div className="intro-row">
                <p className="intro">
                  White starts from the top-left corner, black from the bottom-right.
                  Move like a chess knight. The square you leave becomes blocked with a
                  red cross. If you cannot move on your turn, you lose.
                </p>
                <button className="reset-button" onClick={resetGame} type="button">
                  New game
                </button>
              </div>
            </div>

            <div className="status-row">
              <div className={`turn-card ${currentPlayer} ${winner ? 'inactive' : ''}`}>
                <span className="piece-icon" aria-hidden="true">
                  <HorseIcon player={currentPlayer} />
                </span>
                <div>
                  <p className="card-label">Current turn</p>
                  <strong>{PLAYER_LABELS[currentPlayer]}</strong>
                </div>
              </div>

              <div className="turn-card summary">
                <p className="card-label">Game state</p>
                <strong>
                  {winner
                    ? `${PLAYER_LABELS[winner]} wins`
                    : `${validMoves.length} move${validMoves.length === 1 ? '' : 's'} available`}
                </strong>
              </div>
            </div>
          </aside>

          <div className="board-column">
            <div className="board-area">
              <div
                className="board"
                role="grid"
                aria-label="Trap The Horse game board"
              >
                {Array.from({ length: BOARD_SIZE }, (_, row) =>
                  Array.from({ length: BOARD_SIZE }, (_, col) => {
                    const cellKey = keyForCell(row, col)
                    const isLightSquare = (row + col) % 2 === 0
                    const isBlocked = blockedCells.has(cellKey)
                    const isWhite = positions.white.row === row && positions.white.col === col
                    const isBlack = positions.black.row === row && positions.black.col === col
                    const isValidMove = validMoveKeys.has(cellKey) && !winner

                    return (
                      <button
                        key={cellKey}
                        className={[
                          'cell',
                          isLightSquare ? 'light' : 'dark',
                          isBlocked ? 'blocked' : '',
                          isValidMove ? 'valid' : '',
                          isWhite ? 'occupied-white' : '',
                          isBlack ? 'occupied-black' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => handleCellClick(row, col)}
                        type="button"
                        role="gridcell"
                        aria-label={`Row ${row + 1}, column ${col + 1}`}
                      >
                        {isBlocked && <span className="cross">×</span>}
                        {isWhite && (
                          <span className="horse white" aria-hidden="true">
                            <HorseIcon player="white" />
                          </span>
                        )}
                        {isBlack && (
                          <span className="horse black" aria-hidden="true">
                            <HorseIcon player="black" />
                          </span>
                        )}
                        {isValidMove && <span className="move-dot" aria-hidden="true" />}
                      </button>
                    )
                  }),
                )}
              </div>

              <aside className="legend">
                <div className="legend-item">
                  <span className="legend-chip white-chip">
                    <HorseIcon player="white" />
                  </span>
                  <span>White horse</span>
                </div>
                <div className="legend-item">
                  <span className="legend-chip black-chip">
                    <HorseIcon player="black" />
                  </span>
                  <span>Black horse</span>
                </div>
                <div className="legend-item">
                  <span className="legend-chip cross-chip">×</span>
                  <span>Blocked square</span>
                </div>
                <div className="legend-item">
                  <span className="legend-chip move-chip" />
                  <span>Available move</span>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {winner && (
        <div className="winner-modal-backdrop" role="presentation">
          <div
            className="winner-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="winner-title"
          >
            <div className={`winner-piece ${winner}`}>
              <HorseIcon player={winner} />
            </div>
            <p className="winner-kicker">Game over</p>
            <h2 id="winner-title">{PLAYER_LABELS[winner]} is the winner</h2>
            <button className="reset-button winner-button" onClick={resetGame} type="button">
              Play again
            </button>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
