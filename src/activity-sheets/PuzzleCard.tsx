import type { Puzzle } from './types';
import LogicPuzzleCard from './LogicPuzzleCard';
import WordSearchCard from './WordSearchCard';

const BORDER_COLORS = [
  'border-blue-400', 'border-violet-400', 'border-orange-400',
  'border-emerald-400', 'border-pink-400', 'border-amber-400',
];
const TITLE_COLORS = [
  'text-blue-600', 'text-violet-600', 'text-orange-500',
  'text-emerald-600', 'text-pink-600', 'text-amber-600',
];

interface Props {
  puzzle: Puzzle;
  index: number;
}

/** Dispatches to the right card by activity type, rotating accent colors by index. */
export default function PuzzleCard({ puzzle, index }: Props) {
  const color = index % BORDER_COLORS.length;
  const borderClass = BORDER_COLORS[color];
  const titleClass = TITLE_COLORS[color];

  switch (puzzle.type) {
    case 'word_search':
      return <WordSearchCard puzzle={puzzle} borderClass={borderClass} titleClass={titleClass} />;
    case 'logic_puzzle':
      return <LogicPuzzleCard puzzle={puzzle} borderClass={borderClass} titleClass={titleClass} />;
  }
}
