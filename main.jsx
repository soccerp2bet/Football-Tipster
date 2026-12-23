import React from "react";
import { createRoot } from "react-dom/client";
import { Activity, BarChart3, CalendarDays, ChevronRight, CircleUserRound, Shield, Trophy, Users } from "lucide-react";
import "./style.css";

function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Shield size={25} strokeWidth={2.2} /></div>
          <div><div className="brand-name">FOOTBALL <span>TIPSTER</span></div><div className="brand-sub">ANALISI • DATI • CALCIO</div></div>
        </div>
        <button className="login-btn">Accedi</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-kicker"><span className="pulse"></span> LA TUA PIATTAFORMA CALCISTICA</div>
          <h1>Il calcio, letto<br /><em>con un altro</em> approccio.</h1>
          <p>Analisi, statistiche e pronostici selezionati. Tutto il calcio, in un'unica piattaforma.</p>
          <div className="hero-actions"><button className="primary-btn">Entra nella piattaforma <ChevronRight size={18}/></button><span className="hero-note">Accesso riservato agli utenti registrati</span></div>
          <div className="pitch-lines" aria-hidden="true"><div className="pitch-circle"></div><div className="pitch-mid"></div><div className="pitch-box left"></div><div className="pitch-box right"></div></div>
        </section>

        <section className="section">
          <div className="section-heading"><div><div className="eyebrow">ESPLORA LA PIATTAFORMA</div><h2>Dentro il gioco.</h2></div><span className="section-tag">FOOTBALL TIPSTER</span></div>
          <div className="feature-grid">
            <article className="feature-card"><div className="feature-icon green"><Activity/></div><h3>Analisi & Pronostici</h3><p>Approfondimenti e selezioni pubblicate dagli esperti autorizzati.</p><span className="card-link">Scopri di più <ChevronRight size={16}/></span></article>
            <article className="feature-card"><div className="feature-icon blue"><BarChart3/></div><h3>Statistiche</h3><p>Lettura delle partite attraverso dati, numeri e contesto.</p><span className="card-link">Scopri di più <ChevronRight size={16}/></span></article>
            <article className="feature-card"><div className="feature-icon lime"><Trophy/></div><h3>Risultati</h3><p>Consulta lo storico e l'esito delle analisi pubblicate.</p><span className="card-link">Scopri di più <ChevronRight size={16}/></span></article>
          </div>
        </section>

        <section className="access-panel">
          <div className="access-copy"><div className="eyebrow">COMMUNITY</div><h2>Un punto di incontro<br/>per chi vive il calcio.</h2><p>Accedi per consultare i contenuti riservati, seguire gli esperti e gestire il tuo profilo.</p></div>
          <div className="access-items"><div><Users/><span>Esperti approvati</span></div><div><CalendarDays/><span>Contenuti aggiornati</span></div><div><CircleUserRound/><span>Area personale</span></div></div>
        </section>
      </main>
      <footer><div className="footer-brand">FOOTBALL <span>TIPSTER</span></div><div>Una piattaforma dedicata all'analisi calcistica.</div><small>Contenuti informativi. Nessuna garanzia di risultato.</small></footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
