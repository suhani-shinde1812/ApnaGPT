
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/users", {
        name: name.trim(),
        email: email.trim(),
        password: password,
      });

      console.log("Registration successful:", response.data);

      alert("Account created successfully! Please sign in.");

      navigate("/login");

    } catch (err: any) {
      console.error("Registration failed:", err);

      const message =
        err.response?.data?.detail ||
        "Registration failed. Please try again.";

      setError(
        typeof message === "string"
          ? message
          : "Please check your registration details."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">

        <div className="register-brand">
          <div className="register-logo">
            <Sparkles size={25} />
          </div>
          <h1>ApnaGPT</h1>
          <p>Your Intelligent Personal AI Workspace</p>
        </div>

        <div className="register-card">
          <div className="register-heading">
            <h2>Create your account</h2>
            <p>Start your AI-powered workspace today.</p>
          </div>

          <form onSubmit={handleRegister}>

            <label htmlFor="name">Full name</label>
            <div className="register-input-wrapper">
              <User size={18} />
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <label htmlFor="register-email">Email address</label>
            <div className="register-input-wrapper">
              <Mail size={18} />
              <input
                id="register-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <label htmlFor="register-password">Password</label>
            <div className="register-input-wrapper">
              <Lock size={18} />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <label htmlFor="confirm-password">Confirm password</label>
            <div className="register-input-wrapper">
              <Lock size={18} />
              <input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>

            {error && (
              <p className="register-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>

          </form>

          <p className="register-login">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </p>
        </div>

        <p className="register-footer">
          © 2026 ApnaGPT. Your AI workspace.
        </p>

      </div>
    </div>
  );
}

export default Register;
