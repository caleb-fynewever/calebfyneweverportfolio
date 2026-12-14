import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import privacyPolicyUrl from "./privacy-policy.txt";
import termsOfServiceUrl from "./terms-of-service.txt";
import "./Legal.css";

const POLICY_CONTENT = {
  privacy: {
    title: "Privacy Policy",
    url: privacyPolicyUrl,
  },
  terms: {
    title: "Terms of Service",
    url: termsOfServiceUrl,
  },
};

export default function Legal({ type }) {
  const policy = POLICY_CONTENT[type];
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch(policy.url)
      .then(response => {
        if (!response.ok) throw new Error(`Could not load policy text (${response.status}).`);
        return response.text();
      })
      .then(text => {
        if (active) setContent(text);
      })
      .catch(loadError => {
        if (active) setError(loadError.message);
      });

    return () => { active = false; };
  }, [policy.url]);

  return (
    <main className="legal-page section-shell">
      <div className="legal-content">
        <p className="legal-eyebrow">caleb fynewever / legal</p>
        <h1>{policy.title}</h1>
        <div className="legal-copy" aria-live="polite">
          {error ? <p role="alert">{error}</p> : content || <p>Loading policy text…</p>}
        </div>
        <nav className="legal-switcher" aria-label="Legal pages">
          <Link to="/privacy-policy" aria-current={type === "privacy" ? "page" : undefined}>Privacy Policy</Link>
          <Link to="/terms-of-service" aria-current={type === "terms" ? "page" : undefined}>Terms of Service</Link>
        </nav>
        <Link className="legal-home-link" to="/">back to the portfolio</Link>
      </div>
    </main>
  );
}
