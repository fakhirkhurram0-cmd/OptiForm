
"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setError(
          error.message === "Email not confirmed"
            ? "Please confirm your email address before signing in."
            : error.message
        );
        return;
      }

      router.replace("/workspace");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-mark">O</span>
          <span>OPTIFORM</span>
        </Link>

        <div className="navlinks">
          <span>OPTICAL BUSINESS MANAGEMENT</span>
          <span>SECURE ACCESS</span>
        </div>

        <Link href="/signup" className="btn">
          Create Account
        </Link>
      </header>

      <section className="auth-wrap">
        <div className="auth-scene" aria-hidden="true">
          <div className="stage">
            <div className="stage-glow" />
            <div className="optic-orbit">
              <div className="lens-core" />
              <span className="orbit-dot one" />
              <span className="orbit-dot two" />
              <span className="orbit-dot three" />
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="eyebrow">
            <span>✦</span>
            YOUR BUSINESS, REIMAGINED
          </div>

          <div style={{ marginTop: 24, marginBottom: 28 }}>
            <h1>Welcome back.</h1>
            <p className="subtle">
              Sign in to your OptiForm account and manage your optical
              business with confidence.
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="field">
              <label htmlFor="login-email">EMAIL ADDRESS</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">PASSWORD</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <div className="notice notice-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary full"
              style={{ marginTop: 12, padding: 15 }}
            >
              {loading ? "Authenticating..." : "Sign In to OptiForm"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="separator">SECURE ACCOUNT ACCESS</div>

          <p
            className="subtle"
            style={{ textAlign: "center", fontSize: 12 }}
          >
            Don't have an account?{" "}
            <Link
              href="/signup"
              style={{ color: "#91d1ff", fontWeight: 700 }}
            >
              Create your account →
            </Link>
          </p>

          <div
            style={{
              marginTop: 28,
              paddingTop: 18,
              borderTop: "1px solid rgba(157,190,226,.14)",
              textAlign: "center",
            }}
          >
            <span
              className="muted"
              style={{ fontSize: 10, letterSpacing: ".12em" }}
            >
              OPTIFORM · SMART OPTICAL MANAGEMENT
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
