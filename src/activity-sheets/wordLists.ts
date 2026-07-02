// ─── Themed word lists ────────────────────────────────────────────────────────
// The authored source for word-search generation. Grids are derived from these
// lists deterministically (see wordSearch.ts) — no runtime AI.
//
// Rules for adding words:
//  • Single token, letters only (no spaces, hyphens, or punctuation).
//  • Kid-appropriate and recognizable for the theme.
//  • Keep a spread of lengths — short words fit the small (warmup) grids.
//
// Pokémon note: these names are trademarks of Nintendo/Game Freak. Fine for
// personal/family sheets; do not ship in anything published under the brand.

export interface ThemeWordList {
  /** Theme id — must match a theme in ActivitySheetsPage's ALL_THEMES. */
  theme: string
  /** Uppercase, letters only. Order is not significant (selection is seeded). */
  words: string[]
}

export const WORD_LISTS: ThemeWordList[] = [
  {
    theme: 'cats',
    words: [
      'PAW', 'PURR', 'MEOW', 'NAP', 'TAIL', 'CLAW', 'WHISKER', 'KITTEN',
      'TABBY', 'CALICO', 'SIAMESE', 'YARN', 'MOUSE', 'POUNCE', 'FLUFFY',
    ],
  },
  {
    theme: 'space',
    words: [
      'STAR', 'MOON', 'MARS', 'COMET', 'ORBIT', 'ROCKET', 'PLANET', 'GALAXY',
      'NEBULA', 'METEOR', 'SATURN', 'JUPITER', 'ASTEROID', 'ECLIPSE', 'GRAVITY',
    ],
  },
  {
    theme: 'ocean',
    words: [
      'FISH', 'CRAB', 'WAVE', 'CORAL', 'SHARK', 'WHALE', 'OCTOPUS', 'DOLPHIN',
      'SEAWEED', 'TURTLE', 'JELLY', 'STARFISH', 'LAGOON', 'CURRENT', 'ANEMONE',
    ],
  },
  {
    theme: 'food',
    words: [
      'PIE', 'JAM', 'RICE', 'BREAD', 'APPLE', 'CHEESE', 'BANANA', 'NOODLE',
      'PIZZA', 'COOKIE', 'PANCAKE', 'CARROT', 'PICKLE', 'PRETZEL', 'MUFFIN',
    ],
  },
  {
    theme: 'animals',
    words: [
      'FOX', 'OWL', 'BEAR', 'TIGER', 'ZEBRA', 'MONKEY', 'RABBIT', 'GIRAFFE',
      'PENGUIN', 'ELEPHANT', 'KANGAROO', 'DOLPHIN', 'PANDA', 'LIZARD', 'BEAVER',
    ],
  },
  {
    theme: 'pokemon',
    words: [
      'PIKACHU', 'EEVEE', 'MEOWTH', 'PSYDUCK', 'SNORLAX', 'GENGAR', 'ONIX',
      'DITTO', 'LAPRAS', 'VULPIX', 'SQUIRTLE', 'BULBASAUR', 'CHARMANDER',
      'JIGGLYPUFF', 'GROWLITHE',
    ],
  },
]
