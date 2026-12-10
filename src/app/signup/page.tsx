
"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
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
          emailRedirectTo: `${window.location.origin}/workspace`,
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        router.replace("/workspace");
        router.refresh();
        return;
      }

      setMessage(
        "Your account has been created! Please check your email to confirm your address before signing in."
      );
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
          <span>CREATE YOUR ACCOUNT</span>
        </div>

        <Link href="/login" className="btn">
          Sign In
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
            START YOUR JOURNEY
          </div>

          <div style={{ marginTop: 24, marginBottom: 25 }}>
            <h1>Create account.</h1>
            <p className="subtle">
              Set up your OptiForm account and bring your optical
              business management into one intelligent workspace.
            </p>
          </div>

          <form onSubmit={handleSignup}>
            <div className="field">
              <label htmlFor="signup-name">FULL NAME</label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>

            <div className="field">
              <label htmlFor="signup-email">EMAIL ADDRESS</label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="signup-password">CREATE PASSWORD</label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>

            {error && (
              <div className="notice notice-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            {message && (
              <div className="notice notice-success" role="status">
                <span>✓</span>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary full"
              style={{ marginTop: 12, padding: 15 }}
            >
              {loading ? "Creating Account..." : "Create My Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="separator">YOUR BUSINESS STARTS HERE</div>

          <p
            className="subtle"
            style={{ textAlign: "center", fontSize: 12 }}
          >
            Already have an account?{" "}
            <Link
              href="/login"
              style={{ color: "#91d1ff", fontWeight: 700 }}
            >
              Sign In →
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
