
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    try {
      setLoading(true);

      // FastAPI OAuth2 login expects form-encoded data.
      const formData = new URLSearchParams();

      formData.append("username", email.trim());
      formData.append("password", password);

      const response = await api.post("/auth/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      // Receive JWT access token from backend.
      const token = response.data.access_token;

      // Store token for the current browser session.
      sessionStorage.setItem("access_token", token);

      // Navigate to the original dashboard.
      navigate("/dashboard", { replace: true });

    } catch (err: unknown) {
      const message =
        (err as {
          response?: {
            data?: {
              detail?: string;
            };
          };
        }).response?.data?.detail;

      setError(
        typeof message === "string"
          ? message
          : "Login failed. Please check your email and password."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* ApnaGPT Branding */}
        <div className="login-brand">
          <div className="login-logo">
            <Sparkles size={25} />
          </div>

          <h1>ApnaGPT</h1>

          <p>Your Intelligent Personal AI Workspace</p>
        </div>

        {/* Login Card */}
        <div className="login-card">

          <div className="login-heading">
            <h2>Welcome back</h2>
            <p>Sign in to continue to your workspace.</p>
          </div>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <label htmlFor="email">
              Email address
            </label>

            <div className="login-input-wrapper">
              <Mail size={18} />

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            {/* Password */}
            <label htmlFor="password">
              Password
            </label>

            <div className="login-input-wrapper">
              <Lock size={18} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>

          </form>

          {/* Registration Link */}
          <p className="login-register">
            Don't have an account?{" "}
            <Link to="/register">
              Create account
            </Link>
          </p>

        </div>

        {/* Footer */}
        <p className="login-footer">
          © 2026 ApnaGPT. Your AI workspace.
        </p>

      </div>
    </div>
  );
}

export default Login;
