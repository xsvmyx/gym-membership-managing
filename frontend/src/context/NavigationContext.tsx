import React, { createContext, useContext, useEffect, useState } from 'react';

export type NavigationPath = '/login' | '/members' | '/subscriptions' | '/sessions' | '/contact';

interface NavigationContextType {
  currentPath: NavigationPath;
  navigate: (path: NavigationPath) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<NavigationPath>(() => {
    const path = window.location.pathname as NavigationPath;
    if (['/login', '/members', '/subscriptions', '/sessions', '/contact'].includes(path)) {
      return path;
    }
    return '/members';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname as NavigationPath;
      if (['/login', '/members', '/subscriptions', '/sessions', '/contact'].includes(path)) {
        setCurrentPath(path);
      } else {
        setCurrentPath('/members');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: NavigationPath) => {
    setCurrentPath(path);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  };

  return (
    <NavigationContext.Provider value={{ currentPath, navigate }}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
