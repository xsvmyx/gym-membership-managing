import React, { useState } from 'react';
import {
  Users,
  CreditCard,
  History,
  PhoneCall,
  Sun,
  Moon,
  // LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { type NavigationPath, useNavigation } from '../../context/NavigationContext';

export const Sidebar: React.FC = () => {
  const { currentPath, navigate } = useNavigation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);


  const navItems = [
    {
      name: 'Membres',
      path: '/members' as NavigationPath,
      icon: Users,
      badge: null,
    },
    {
      name: 'Abonnements',
      path: '/subscriptions' as NavigationPath,
      icon: CreditCard,
      badge: null,
    },
    {
      name: 'Historique Séances',
      path: '/sessions' as NavigationPath,
      icon: History,
      badge: null,
    },
    {
      name: 'Contact Us',
      path: '/contact' as NavigationPath,
      icon: PhoneCall,
      badge: 'Bientôt',
    },
  ];

  return (
    <aside
      className={`relative flex flex-col justify-between border-r border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl transition-all duration-300 z-30 select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Collapse Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3.5 top-7 z-40 flex h-7 w-7 items-center justify-center rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 shadow-lg hover:border-red-500 hover:text-red-500 dark:hover:text-white transition-colors cursor-pointer"
        aria-label={isCollapsed ? 'Déplier la barre latérale' : 'Replier la barre latérale'}
      >
        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>

      {/* Top Section - Brand & Logo */}
      <div className="flex flex-col">
        <div className="flex items-center gap-3 px-5 py-6 border-b border-zinc-200 dark:border-zinc-800/80">
          <div className="relative flex items-center justify-center shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800 shadow-inner">
            <img
              src="/image.png"
              alt="Gym Logo"
              className="h-10 w-10 object-contain rounded-lg transition-transform hover:scale-105"
            />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="font-extrabold text-base tracking-tight text-zinc-900 dark:text-white flex items-center gap-1.5">
                ENERGY <span className="text-red-500">GYM</span>
              </span>
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                Manager
              </span>
            </div>
          )}
        </div>

        {/* Navigation items */}
        <nav className="flex flex-col gap-1.5 px-3 py-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                title={isCollapsed ? item.name : undefined}
                className={`group flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-red-50 text-red-600 dark:bg-red-600/15 dark:text-white border-l-4 border-red-500 shadow-sm pl-3'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900/80 hover:text-zinc-900 dark:hover:text-zinc-100'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-red-500' : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200'
                  }`}
                />
                {!isCollapsed && (
                  <span className="flex-1 text-left truncate tracking-wide">
                    {item.name}
                  </span>
                )}
                {!isCollapsed && item.badge && (
                  <span className="rounded-full bg-zinc-100 dark:bg-zinc-800/90 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/60">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section - Manager Profile, Theme Toggle & Logout */}
      <div className="flex flex-col gap-3 p-3 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/60">
        {/* Manager info */}
        {!isCollapsed && user && (
          <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-zinc-900/60 p-2.5 border border-zinc-200 dark:border-zinc-800/60">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600/15 dark:bg-red-600/20 text-red-600 dark:text-red-400 font-bold text-xs shrink-0">
              {user.email.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{user.email}</span>
              <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-red-500 dark:text-red-400" /> Administrateur
              </span>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className={`flex items-center gap-2 ${isCollapsed ? 'flex-col' : 'justify-between'}`}>
          {/* Theme switch button */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center rounded-xl p-2.5 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer border border-transparent hover:border-zinc-300 dark:hover:border-zinc-800 w-full"
            title={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-amber-400 hover:rotate-45 transition-transform shrink-0" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-500 hover:-rotate-12 transition-transform shrink-0" />
            )}
            {!isCollapsed && (
              <span className="ml-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {theme === 'dark' ? 'Mode Sombre' : 'Mode Clair'}
              </span>
            )}
          </button>


          {/* Logout button */}
          {/* <button
            onClick={logout}
            className="flex items-center justify-center rounded-xl p-2.5 text-zinc-400 hover:bg-red-950/40 hover:text-red-400 transition-colors cursor-pointer border border-transparent hover:border-red-900/50"
            title="Se déconnecter"
            aria-label="Déconnexion"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!isCollapsed && (
              <span className="ml-2 text-xs font-medium text-red-400">Déconnexion</span>
            )}
          </button> */}
        </div>
      </div>
    </aside>
  );
};
