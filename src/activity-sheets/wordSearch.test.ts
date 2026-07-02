import { describe, it, expect } from 'vitest'
import { generateWordSearch, buildWordSearchBank, wordSearchBank } from './wordSearch'
import { validatePuzzle, validateBank } from './puzzleBank'
import { WORD_LISTS } from './wordLists'
import type { WordSearch } from './types'

const opts = {
  id: 'cats-wordsearch-standard-a',
  title: 'Cats Word Search',
  theme: 'cats',
  words: WORD_LISTS.find(l => l.theme === 'cats')!.words,
  difficulty: 'standard' as const,
}

describe('generateWordSearch', () => {
  it('is deterministic — same id yields identical output', () => {
    expect(generateWordSearch(opts)).toEqual(generateWordSearch(opts))
  })

  it('produces different grids for different ids', () => {
    const a = generateWordSearch({ ...opts, id: 'cats-wordsearch-standard-a' })
    const b = generateWordSearch({ ...opts, id: 'cats-wordsearch-standard-b' })
    expect(a.grid).not.toEqual(b.grid)
  })

  it('builds a square grid sized to the difficulty', () => {
    const ws = generateWordSearch(opts) // standard = 12
    expect(ws.grid).toHaveLength(12)
    expect(ws.grid.every(row => row.length === 12)).toBe(true)
  })

  it('fills every cell with a single A–Z letter', () => {
    const ws = generateWordSearch(opts)
    expect(ws.grid.flat().every(c => /^[A-Z]$/.test(c))).toBe(true)
  })

  it('every listed word is actually placed and spelled in the grid', () => {
    const ws = generateWordSearch(opts)
    expect(ws.words.length).toBeGreaterThan(0)
    for (const p of ws.placements) {
      const delta: Record<string, [number, number]> = {
        E: [0, 1], S: [1, 0], SE: [1, 1], NE: [-1, 1],
        W: [0, -1], N: [-1, 0], SW: [1, -1], NW: [-1, -1],
      }
      const [dr, dc] = delta[p.dir]
      let spelled = ''
      for (let k = 0; k < p.word.length; k++) spelled += ws.grid[p.row + dr * k][p.col + dc * k]
      expect(spelled).toBe(p.word)
      expect(ws.words).toContain(p.word)
    }
  })

  it('never selects a word longer than the grid', () => {
    const ws = generateWordSearch(opts)
    expect(ws.words.every(w => w.length <= ws.grid.length)).toBe(true)
  })

  it('warmup uses only forward directions (no reversed words)', () => {
    const ws = generateWordSearch({ ...opts, id: 'cats-wordsearch-warmup-a', difficulty: 'warmup' })
    expect(ws.placements.every(p => p.dir === 'E' || p.dir === 'S')).toBe(true)
  })

  it('passes validatePuzzle', () => {
    expect(validatePuzzle(generateWordSearch(opts))).toHaveLength(0)
  })
})

describe('validatePuzzle (word_search)', () => {
  const valid = generateWordSearch(opts)

  it('rejects a placement that does not spell its word', () => {
    const bad: WordSearch = {
      ...valid,
      placements: valid.placements.map((p, i) =>
        i === 0 ? { ...p, word: 'ZZZZ', row: 0, col: 0, dir: 'E' } : p,
      ),
      words: [...valid.words, 'ZZZZ'],
    }
    expect(validatePuzzle(bad).some(e => e.field.startsWith('placements'))).toBe(true)
  })

  it('rejects a non-rectangular grid', () => {
    const bad = { ...valid, grid: valid.grid.map((r, i) => (i === 0 ? r.slice(0, -1) : r)) }
    expect(validatePuzzle(bad).some(e => e.field.startsWith('grid'))).toBe(true)
  })

  it('rejects a listed word with no placement', () => {
    const bad = { ...valid, words: [...valid.words, 'GHOST'] }
    expect(validatePuzzle(bad).some(e => e.field === 'words')).toBe(true)
  })
})

describe('buildWordSearchBank', () => {
  it('is exported prebuilt and validates', () => {
    expect(wordSearchBank.length).toBeGreaterThan(0)
    expect(() => validateBank(wordSearchBank)).not.toThrow()
  })

  it('has unique ids across the bank', () => {
    const ids = buildWordSearchBank().map(w => w.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('covers every theme in WORD_LISTS', () => {
    const themes = new Set(wordSearchBank.flatMap(w => w.themes))
    for (const { theme } of WORD_LISTS) expect(themes.has(theme)).toBe(true)
  })
})
