import type { WordSearch } from './types';

interface Props {
  puzzle: WordSearch;
  borderClass: string;
  titleClass: string;
}

export default function WordSearchCard({ puzzle, borderClass, titleClass }: Props) {
  return (
    <div className={`border-2 ${borderClass} rounded-xl p-5 break-inside-avoid`}>
      <h2 className={`font-bold text-base mb-3 ${titleClass}`}>
        {puzzle.title}
        <span className="ml-2 text-xs font-normal text-slate-400 normal-case">
          ({puzzle.difficulty})
        </span>
      </h2>

      <p className="text-sm text-slate-600 mb-3">Find all {puzzle.words.length} words:</p>

      <div className="flex flex-col sm:flex-row gap-5">
        {/* Letter grid */}
        <div className="overflow-x-auto">
          <table className="border-collapse font-mono">
            <tbody>
              {puzzle.grid.map((row, r) => (
                <tr key={r}>
                  {row.map((letter, c) => (
                    <td
                      key={c}
                      className="w-6 h-6 text-center text-sm font-bold text-slate-800 uppercase tracking-widest"
                    >
                      {letter}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Word list */}
        <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-6 gap-y-1 text-sm text-slate-700 self-start">
          {puzzle.words.map(word => (
            <li key={word} className="font-mono tracking-wide">☐ {word}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
