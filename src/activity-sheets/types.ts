// ─── Puzzle bank types ───────────────────────────────────────────────────────
// Union broadens as activity types are added.

export type ActivityType = 'logic_puzzle' | 'word_search'

export type Difficulty = 'warmup' | 'standard' | 'challenge'

/** Fields every activity shares — what the query/select engine filters on. */
export interface ActivityBase {
  id: string
  type: ActivityType
  title: string
  /** Inclusive grade range this activity is calibrated for. */
  grade_min: number
  grade_max: number
  /** Searchable theme tags, lowercase kebab-case. e.g. ['cats','calico','ragdoll'] */
  themes: string[]
  difficulty: Difficulty
  /** Always true in the published bank — unverified activities must never be added. */
  verified: true
  verified_at: string  // ISO 8601 date
}

/** Categories are Record<categoryName, allowedValues[]>.
 *  e.g. { breed: ['calico','ragdoll'], treat: ['tuna','salmon'] } */
export type Categories = Record<string, string[]>

/** Solution maps each entity to its full assignment across all categories.
 *  e.g. { Pearl: { breed: 'calico', 'nap spot': 'sunny windowsill' } } */
export type Solution = Record<string, Record<string, string>>

export interface LogicPuzzle extends ActivityBase {
  type: 'logic_puzzle'
  /** Grid dimensions as "${rows}x${cols}" where rows = entity count, cols = sum of category value counts. */
  grid_size: `${number}x${number}`
  entities: string[]
  categories: Categories
  /** Human-readable clue text for display. Order matters — rendered as a numbered list. */
  clues: string[]
  solution: Solution
}

// ─── Word search ──────────────────────────────────────────────────────────────

/** The eight placement directions, as compass points. */
export type WordSearchDirection = 'E' | 'S' | 'SE' | 'NE' | 'W' | 'N' | 'SW' | 'NW'

/** Where a word sits in the grid — the answer key. Following (row,col) along `dir`
 *  for word.length cells spells the word. Coordinates are 0-indexed. */
export interface WordPlacement {
  word: string
  row: number
  col: number
  dir: WordSearchDirection
}

export interface WordSearch extends ActivityBase {
  type: 'word_search'
  /** Square grid of single uppercase A–Z letters, addressed as grid[row][col]. */
  grid: string[][]
  /** Uppercase words the solver must find, as displayed in the word list. */
  words: string[]
  /** One placement per word — proves the word is really in the grid. */
  placements: WordPlacement[]
}

export type Puzzle = LogicPuzzle | WordSearch

// ─── Sheet builder request ────────────────────────────────────────────────────

export interface SheetRequest {
  grade: number
  /** Empty = match any theme */
  themes: string[]
  count: number
  types: ActivityType[]
  /** Optional: filter to specific difficulty */
  difficulty?: Difficulty
}

// ─── Query / filter types ─────────────────────────────────────────────────────

export interface PuzzleQuery {
  grade?: number
  themes?: string[]
  types?: ActivityType[]
  difficulty?: Difficulty
  excludeIds?: string[]
}
