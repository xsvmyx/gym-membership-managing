import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { MembersPage } from './pages/MembersPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { SessionsPage } from './pages/SessionsPage';
import { ContactPage } from './pages/ContactPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 30, // 30 seconds
    },
  },
});

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { currentPath } = useNavigation();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <AppLayout>
      {currentPath === '/subscriptions' && <SubscriptionsPage />}
      {currentPath === '/sessions' && <SessionsPage />}
      {currentPath === '/contact' && <ContactPage />}
      {(currentPath === '/members' || currentPath === '/login' || !['/subscriptions', '/sessions', '/contact'].includes(currentPath)) && (
        <MembersPage />
      )}
    </AppLayout>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <NavigationProvider>
              <AppRoutes />
            </NavigationProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
