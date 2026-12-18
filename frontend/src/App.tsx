import DashboardLayout from "./components/DashboardLayout";
import ExpensesPage from "./pages/ExpensesPage";
import { useState } from "react";
import DashboardPage from "./pages/DashboardPage";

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

        <Route element={user
          ? <DashboardLayout email={user.email} onLogout={() => setUser(null)} />
          : <Navigate to="/login" replace />}>
          <Route path="/dashboard" element={user && <DashboardPage user={user} />} />
          <Route path="/expenses" element={user && <ExpensesPage token={user.token} />} />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
