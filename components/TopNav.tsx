"use client";

import { useState } from "react";
import { nav, site } from "@/data/site";
import RollText from "./RollText";

export default function TopNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="topnav">
      <div className="container topnav-inner">
        <a href="/#top" className="logo" aria-label={`${site.fullName}, home`}>
          <span>
            <span className="logo-first">{site.name}</span>
            {site.fullName.slice(site.name.length)}
          </span>
        </a>

        <nav aria-label="Main">
          <ul className="topnav-links">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="topnav-right">
          <a className="nav-secondary" href={site.githubUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="nav-secondary" href={site.resumeUrl}>
            Résumé
          </a>
          <a className="btn btn-primary btn-nav" href="/#contact">
            <RollText>Hire me</RollText>
          </a>
          <button
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`mobile-menu ${open ? "open" : ""}`}>
        {nav.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <a href={site.githubUrl} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
    </header>
  );
}
