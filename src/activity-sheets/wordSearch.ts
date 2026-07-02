import type { WordSearch, WordSearchDirection, WordPlacement, Difficulty } from './types'
import { WORD_LISTS } from './wordLists'

// ─── Deterministic RNG ────────────────────────────────────────────────────────
// Word searches are generated, not authored, so generation must be reproducible:
// the same id always yields the same grid. That keeps the bank stable across
// builds and lets tests assert exact output.

/** FNV-1a hash → uint32 seed. */
function hashSeed(str: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** mulberry32 — tiny seeded PRNG, returns a function yielding floats in [0, 1). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Fisher–Yates shuffle using the supplied RNG. Returns a new array. */
function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = arr.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// ─── Direction vectors ────────────────────────────────────────────────────────

const DELTAS: Record<WordSearchDirection, readonly [number, number]> = {
  E: [0, 1], S: [1, 0], SE: [1, 1], NE: [-1, 1],
  W: [0, -1], N: [-1, 0], SW: [1, -1], NW: [-1, -1],
}

// ─── Difficulty tuning ────────────────────────────────────────────────────────

interface DifficultyConfig {
  size: number
  wordCount: number
  dirs: WordSearchDirection[]
  gradeMin: number
  gradeMax: number
}

const DIFFICULTY: Record<Difficulty, DifficultyConfig> = {
  // Forward-only, small grid — findable by early readers.
  warmup:    { size: 9,  wordCount: 6,  dirs: ['E', 'S'],                          gradeMin: 1, gradeMax: 3 },
  // Diagonals in, still no reversed words.
  standard:  { size: 12, wordCount: 8,  dirs: ['E', 'S', 'SE', 'NE'],              gradeMin: 3, gradeMax: 6 },
  // All eight directions, including reversed words.
  challenge: { size: 14, wordCount: 10, dirs: ['E', 'S', 'SE', 'NE', 'W', 'N', 'SW', 'NW'], gradeMin: 5, gradeMax: 9 },
}

// ─── Generation ───────────────────────────────────────────────────────────────

export interface GenerateOptions {
  id: string
  title: string
  theme: string
  /** Candidate words (uppercase, letters only). A seeded subset is placed. */
  words: string[]
  difficulty: Difficulty
  verified_at?: string
}

const PLACEMENT_ATTEMPTS = 250

/**
 * Generates a word search deterministically from `id` (used as the RNG seed).
 * Picks a seeded subset of words that fit the grid, places them without
 * conflicting overlaps, then fills the remainder with random letters.
 * Words that can't be placed after many attempts are dropped, so the returned
 * `words`/`placements` always reflect what is genuinely in the grid.
 */
export function generateWordSearch(opts: GenerateOptions): WordSearch {
  const cfg = DIFFICULTY[opts.difficulty]
  const rng = mulberry32(hashSeed(opts.id))
  const { size } = cfg

  // Only words that physically fit, longest-first (long words are hardest to place).
  const fitting = shuffle(opts.words.filter(w => w.length <= size), rng)
    .slice(0, cfg.wordCount)
    .sort((a, b) => b.length - a.length)

  const grid: (string | null)[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null),
  )
  const placements: WordPlacement[] = []

  const tryPlace = (word: string): boolean => {
    for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
      const dir = cfg.dirs[Math.floor(rng() * cfg.dirs.length)]
      const [dr, dc] = DELTAS[dir]
      const row = Math.floor(rng() * size)
      const col = Math.floor(rng() * size)
      const endR = row + dr * (word.length - 1)
      const endC = col + dc * (word.length - 1)
      if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue

      let ok = true
      for (let k = 0; k < word.length; k++) {
        const cell = grid[row + dr * k][col + dc * k]
        if (cell !== null && cell !== word[k]) { ok = false; break }
      }
      if (!ok) continue

      for (let k = 0; k < word.length; k++) grid[row + dr * k][col + dc * k] = word[k]
      placements.push({ word, row, col, dir })
      return true
    }
    return false
  }

  const placed: string[] = []
  for (const word of fitting) {
    if (tryPlace(word)) placed.push(word)
  }

  // Fill blanks with random letters.
  const filled: string[][] = grid.map(rowArr =>
    rowArr.map(cell => cell ?? ALPHABET[Math.floor(rng() * ALPHABET.length)]),
  )

  // Word list is displayed sorted for scannability; placements keep grid order.
  const words = [...placed].sort((a, b) => a.localeCompare(b))

  return {
    id: opts.id,
    type: 'word_search',
    title: opts.title,
    grade_min: cfg.gradeMin,
    grade_max: cfg.gradeMax,
    themes: [opts.theme],
    difficulty: opts.difficulty,
    grid: filled,
    words,
    placements,
    verified: true,
    verified_at: opts.verified_at ?? '2026-07-02',
  }
}

// ─── Bank ─────────────────────────────────────────────────────────────────────

const DIFFICULTIES: Difficulty[] = ['warmup', 'standard', 'challenge']
const VARIANTS = ['a', 'b'] // two seeds per (theme, difficulty) for variety

function titleFor(theme: string, difficulty: Difficulty): string {
  const label = theme.charAt(0).toUpperCase() + theme.slice(1)
  const kind = difficulty === 'warmup' ? 'Word Hunt'
    : difficulty === 'challenge' ? 'Word Search Challenge'
    : 'Word Search'
  return `${label} ${kind}`
}

/** Builds the full word-search bank deterministically from WORD_LISTS. */
export function buildWordSearchBank(): WordSearch[] {
  const bank: WordSearch[] = []
  for (const { theme, words } of WORD_LISTS) {
    for (const difficulty of DIFFICULTIES) {
      for (const variant of VARIANTS) {
        bank.push(generateWordSearch({
          id: `${theme}-wordsearch-${difficulty}-${variant}`,
          title: titleFor(theme, difficulty),
          theme,
          words,
          difficulty,
        }))
      }
    }
  }
  return bank
}

export const wordSearchBank: WordSearch[] = buildWordSearchBank()
