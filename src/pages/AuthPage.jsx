import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import { supabase } from "../lib/supabaseClient.js";

export default function AuthPage({ mode = "login" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || "/dashboard";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;

        if (data.session) {
          navigate("/dashboard", { replace: true });
        } else {
          setMessage("Your account has been created. Check your email for the confirmation link, then sign in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        navigate(destination, { replace: true });
      }
    } catch (authError) {
      setError(authError.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-art">
        <div className="art-orb orb-one" />
        <div className="art-orb orb-two" />
        <div className="art-grid" />
        <div className="art-content">
          <Brand />
          <div className="art-copy">
            <span className="eyebrow"><i /> PRINT. CREATE. INSPIRE.</span>
            <h1>Ideas deserve<br /><em>beautiful</em> execution.</h1>
            <p>Your creative workspace for design, digital and print services — all in one place.</p>
          </div>
          <div className="art-footer"><span>© 2026 YUGA DIGITAL</span><span>MADE FOR WHAT'S NEXT</span></div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="mobile-brand"><Brand /></div>
        <div className="auth-card">
          <div className="auth-heading">
            <span className="eyebrow purple-eyebrow">{isSignup ? "GET STARTED" : "WELCOME BACK"}</span>
            <h2>{isSignup ? "Create your account" : "Sign in to your space"}</h2>
            <p>{isSignup ? "Join YUGA DIGITAL and bring your ideas to life." : "Enter your details to continue to your dashboard."}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {isSignup && (
              <label>
                <span>Full name</span>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" autoComplete="name" required />
              </label>
            )}
            <label>
              <span>Email address</span>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </label>
            <label>
              <span>Password</span>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={isSignup ? "new-password" : "current-password"} minLength={6} required />
            </label>

            {error && <div className="notice notice-error" role="alert">{error}</div>}
            {message && <div className="notice notice-success" role="status">{message}</div>}

            <button className="primary-button" type="submit" disabled={busy}>
              {busy ? <><span className="button-spinner" /> Please wait…</> : isSignup ? "Create account" : "Sign in"}
              {!busy && <span aria-hidden="true">↗</span>}
            </button>
          </form>

          <div className="auth-switch">
            {isSignup ? "Already have an account?" : "New to YUGA DIGITAL?"}
            {" "}<Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
          </div>
          <div className="secure-note"><span>✦</span> Secure access powered by Supabase</div>
        </div>
      </section>
    </main>
  );
}