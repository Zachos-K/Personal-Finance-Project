import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthPage from "./pages/AuthPage";
import ThemeToggle from "./components/ThemeToggle";

import type { AuthResponse } from "./types/auth";

function App() {
  const [user, setUser] = useState<AuthResponse | null>(null);

  return (
    <BrowserRouter>
      <ThemeToggle />

      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage
                key="login"
                mode="login"
                onSuccess={setUser}
              />
            )
          }
        />

        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage
                key="register"
                mode="register"
                onSuccess={setUser}
              />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            user ? (
              <main className="temporary-dashboard">
                <h1>Welcome to Finora</h1>

                <p>{user.email}</p>

                <button
                  className="primary-button"
                  onClick={() => setUser(null)}
                >
                  Sign out
                </button>
              </main>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;