import './assets/css/App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './layouts/auth';
import AdminLayout from './layouts/admin';
import RTLLayout from './layouts/rtl';
import {
  ChakraProvider,
  Flex,
  Spinner,
} from '@chakra-ui/react';
import initialTheme from './theme/theme'; //  { themeGreen }
import { useState } from 'react';
import { AuthProvider, useAuth } from 'contexts/AuthContext';
// Chakra imports

function RequireAuth({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  return children;
}

function AppRoutes({ currentTheme, setTheme }) {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <Flex align="center" justify="center" minH="100vh">
        <Spinner size="lg" />
      </Flex>
    );
  }

  return (
    <Routes>
      <Route
        path="auth/*"
        element={
          isAuthenticated ? <Navigate to="/admin" replace /> : <AuthLayout />
        }
      />
      <Route
        path="admin/*"
        element={
          <RequireAuth>
            <AdminLayout theme={currentTheme} setTheme={setTheme} />
          </RequireAuth>
        }
      />
      <Route
        path="rtl/*"
        element={
          <RequireAuth>
            <RTLLayout theme={currentTheme} setTheme={setTheme} />
          </RequireAuth>
        }
      />
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? '/admin' : '/auth/sign-in'}
            replace
          />
        }
      />
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? '/admin' : '/auth/sign-in'}
            replace
          />
        }
      />
    </Routes>
  );
}

export default function Main() {
  // eslint-disable-next-line
  const [currentTheme, setCurrentTheme] = useState(initialTheme);
  return (
    <ChakraProvider theme={currentTheme}>
      <AuthProvider>
        <AppRoutes currentTheme={currentTheme} setTheme={setCurrentTheme} />
      </AuthProvider>
    </ChakraProvider>
  );
}
