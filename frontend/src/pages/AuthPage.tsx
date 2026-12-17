import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
  Wallet,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  Lock,
  TrendingUp,
} from "lucide-react";

import { login, register } from "../api/authService";
import type { AuthResponse } from "../types/auth";

interface AuthPageProps {
  mode: "login" | "register";
  onSuccess: (user: AuthResponse) => void;
}

export default function AuthPage({
  mode,
  onSuccess,
}: AuthPageProps) {
  const isLogin = mode === "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const request = {
        email: email.trim(),
        password,
      };

      const result = isLogin
        ? await login(request)
        : await register(request);

      if (!result.token) {
        setError("The server did not return an authentication token.");
        return;
      }

      onSuccess(result);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 401) {
          setError("Invalid email or password.");
        } else if (status === 409) {
          setError("An account with this email already exists.");
        } else if (status === 400) {
          setError("Please check your email and password.");
        } else if (!error.response) {
          setError("Unable to connect to the server.");
        } else {
          setError("Something went wrong. Please try again.");
        }
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="brand-logo">
          <div className="logo-icon">
            <Wallet size={26} />
          </div>

          <span>Finora</span>
        </div>

        <div className="brand-content">
          <h1>
            Your finances.
            <br />
            <span>Under control.</span>
          </h1>

          <p>
            Track your spending, manage your budget
            and understand where your money goes.
          </p>

          <div className="preview-card">
            <div className="preview-header">
              <span>Monthly budget</span>
              <TrendingUp size={22} />
            </div>

            <h2>€1,200.00</h2>

            <div className="progress-track">
              <div className="progress-value" />
            </div>

            <div className="preview-footer">
              <span>€845.50 spent</span>
              <span>€354.50 left</span>
            </div>

            <small>Example budget</small>
          </div>
        </div>

        <span className="brand-footer">
          © Finora
        </span>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <div className="mobile-logo">
            <Wallet size={28} />
            Finora
          </div>

          <h2>
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>

          <p className="form-subtitle">
            {isLogin
              ? "Sign in to manage your finances."
              : "Start managing your finances today."}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <div className="input-wrapper">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="input-wrapper">
                <Lock size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={isLogin
                    ? "current-password"
                    : "new-password"}
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword
                    ? "Hide password"
                    : "Show password"}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirm password
                </label>

                <div className="input-wrapper">
                  <Lock size={19} />

                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign in"
                  : "Create account"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <Link to={isLogin ? "/register" : "/login"}>
              {isLogin ? " Create account" : " Sign in"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}