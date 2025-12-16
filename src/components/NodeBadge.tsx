import type { ConsistencyLevel } from '../config/api';
import { API_CONFIG, THEME_COLORS } from '../config/api';

interface NodeBadgeProps {
   level: ConsistencyLevel;
}

export function NodeBadge({ level }: NodeBadgeProps) {
   const config = level === 'master'
      ? API_CONFIG.MASTER
      : level === 'strong'
         ? API_CONFIG.STRONG
         : level === 'eventually'
            ? API_CONFIG.EVENTUALLY
            : API_CONFIG.WEAK;

   const theme = THEME_COLORS[level];

   return (
      <div className="flex items-center gap-2">
         <span className="text-gray-400 text-sm">Connected to:</span>
         <span className={`${theme.text} font-bold text-sm`}>
            {config.LABEL}
         </span>
         <span className={`w-2 h-2 rounded-full ${theme.bg} animate-pulse`} />
      </div>
   );
}
