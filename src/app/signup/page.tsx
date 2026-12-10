
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      // Direct entry after successful registration
      if (data.session) {
        router.replace("/workspace");
        router.refresh();
        return;
      }

      setError(
        "Account created, but no active session was returned. Please disable Confirm email in Supabase Authentication settings and try again."
      );
      setLoading(false);

    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">O</div>
          OptiForm
        </div>

        <Link href="/login" className="btn">
          Sign In
        </Link>
      </header>

      <div className="auth-wrap">
        <div className="auth-card">
          <span className="eyebrow">
            Create your account
          </span>

          <h1>Get Started</h1>

          <p className="subtle">
            Create your OptiForm account and access your
            optical business workspace immediately.
          </p>

          <form onSubmit={handleSignup}>
            <div className="field">
              <label>Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>

            <div className="field">
              <label>Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
              />
            </div>

            {error && (
              <div className="notice notice-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary full"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="separator">OR</div>

          <p className="subtle" style={{ textAlign: "center" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#8bd7ee" }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
