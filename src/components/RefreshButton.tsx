import type { ConsistencyLevel } from '../config/api';
import { THEME_COLORS } from '../config/api';

interface RefreshButtonProps {
   onClick: () => void;
   isLoading: boolean;
   level: ConsistencyLevel;
}

export function RefreshButton({ onClick, isLoading, level }: RefreshButtonProps) {
   const theme = THEME_COLORS[level];

   return (
      <button
         onClick={onClick}
         disabled={isLoading}
         className={`px-4 py-2 border ${theme.border} ${theme.text} hover:${theme.bg} hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
      >
         {isLoading ? 'Refreshing...' : 'Refresh Data'}
      </button>
   );
}
