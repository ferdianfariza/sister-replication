import { NavLink } from 'react-router-dom';
import { THEME_COLORS } from '../config/api';

export function Navbar() {
   const navItems = [
      { to: '/master', label: 'Master', color: THEME_COLORS.master },
      { to: '/strong', label: 'Strong', color: THEME_COLORS.strong },
      { to: '/eventually', label: 'Eventually', color: THEME_COLORS.eventually },
      { to: '/weak', label: 'Weak', color: THEME_COLORS.weak },
   ];

   return (
      <nav className="flex items-center gap-1">
         <span className="text-white font-bold">AnonymChat</span>
         {navItems.map((item) => (
            <NavLink
               key={item.to}
               to={item.to}
               className={({ isActive }) =>
                  `transition-colors ${isActive ? item.color.text : 'text-gray-500 hover:text-gray-300'
                  }`
               }
            >
               /{item.label}
            </NavLink>
         ))}
      </nav>
   );
}
