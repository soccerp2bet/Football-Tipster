import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  Activity, BarChart3, CalendarDays, ChevronRight,
  CircleUserRound, Shield, Trophy, Users, LogOut
} from "lucide-react";
import "./style.css";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

function App() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setMessage(error.message);
      setSession(data?.session ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => setSession(currentSession)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  function isAdult(date) {
    if (!date) return false;
    const birth = new Date(date + "T00:00:00");
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();
    const month = today.getMonth() - birth.getMonth();

    if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age >= 18 && birth <= today;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        if (!isAdult(birthDate)) {
          setMessage("La registrazione è riservata ai maggiorenni (+18).");
          return;
        }

        if (password.length < 8) {
          setMessage("La password deve contenere almeno 8 caratteri.");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { birth_date: birthDate }
          }
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Registrazione completata!");
        } else {
          setMessage("Controlla la tua email per confermare la registrazione.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message || "Si è verificato un errore.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) setMessage(error.message);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Shield size={25} strokeWidth={2.2} /></div>
          <div>
            <div className="brand-name">FOOTBALL <span>TIPSTER</span></div>
            <div className="brand-sub">ANALISI • DATI • CALCIO</div>
          </div>
        </div>

        {session && (
          <button className="login-btn" onClick={logout}>
            <LogOut size={16} /> Esci
          </button>
        )}
      </header>

      {!session ? (
        <main className="auth-area">
          <section className="auth-card">
            <div className="eyebrow">FOOTBALL TIPSTER</div>
            <h1>{mode === "register" ? "Crea il tuo account" : "Bentornato"}</h1>
            <p>
              {mode === "register"
                ? "Registrati per entrare nella piattaforma."
                : "Accedi per consultare i contenuti riservati."}
            </p>

            <form onSubmit={handleSubmit}>
              {mode === "register" && (
                <label>
                  Data di nascita
                  <input
                    type="date"
                    value={birthDate}
                    onChange={e => setBirthDate(e.target.value)}
                    required
                  />
                </label>
              )}

              <label>
                Email
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="La tua email"
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Almeno 8 caratteri"
                  minLength={8}
                  required
                />
              </label>

              <button className="primary-btn auth-submit" disabled={loading}>
                {loading
                  ? "Attendi..."
                  : mode === "register"
                    ? "Registrati"
                    : "Accedi"}
                <ChevronRight size={18} />
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

            <button
              className="switch-mode"
              onClick={() => {
                setMode(mode === "register" ? "login" : "register");
                setMessage("");
              }}
            >
              {mode === "register"
                ? "Hai già un account? Accedi"
                : "Non hai un account? Registrati"}
            </button>
          </section>
        </main>
      ) : (
        <main>
          <section className="hero">
            <div className="hero-kicker">
              <span className="pulse"></span> LA TUA PIATTAFORMA CALCISTICA
            </div>
            <h1>Il calcio, letto<br /><em>con un altro</em> approccio.</h1>
            <p>Benvenuto su Football Tipster. Sei entrato nella piattaforma.</p>
          </section>

          <section className="section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">AREA RISERVATA</div>
                <h2>Dentro il gioco.</h2>
              </div>
              <span className="section-tag">FOOTBALL TIPSTER</span>
            </div>

            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon green"><Activity /></div>
                <h3>Analisi & Pronostici</h3>
                <p>Contenuti degli esperti autorizzati.</p>
              </article>

              <article className="feature-card">
                <div className="feature-icon blue"><BarChart3 /></div>
                <h3>Statistiche</h3>
                <p>Dati e approfondimenti sulle partite.</p>
              </article>

              <article className="feature-card">
                <div className="feature-icon lime"><Trophy /></div>
                <h3>Risultati</h3>
                <p>Storico delle analisi pubblicate.</p>
              </article>
            </div>
          </section>
        </main>
      )}

      <footer>
        <div className="footer-brand">FOOTBALL <span>TIPSTER</span></div>
        <div>Una piattaforma dedicata all'analisi calcistica.</div>
        <small>Accesso riservato ai maggiorenni. Contenuti informativi.</small>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
