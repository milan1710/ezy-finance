"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./navbar.css";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/category/india", label: "India" },
  { href: "/category/world", label: "World" },
  { href: "/category/tech", label: "Tech" },
  { href: "/category/business", label: "Business" },
  { href: "/category/sports", label: "Sports" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <nav className={`navbar ${isScrolled ? "navbar-scrolled" : ""}`}>
        <div className="top-strip">
          <div className="container top-strip-inner">
            <span>Breaking headlines, India updates, world coverage and market moves.</span>
            <span>Red theme newsroom experience</span>
          </div>
        </div>

        <div className="navbar-container">
          <Link href="/" className="navbar-logo" aria-label="Ezy News home">
            <span className="logo-mark">E</span>
            <div className="logo-copy">
              <span className="logo-text">Ezy News</span>
              <span className="logo-tag">Live headlines</span>
            </div>
          </Link>

          <div className="navbar-links-desktop">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(link.href) ? "active" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="navbar-actions">
            <button className="search-btn" aria-label="Search news">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="M20 20L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>

            <button
              className={`mobile-menu-btn ${isOpen ? "active" : ""}`}
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle navigation"
              aria-expanded={isOpen}
            >
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </button>
          </div>
        </div>
      </nav>

      <div className={`mobile-nav-overlay ${isOpen ? "open" : ""}`} onClick={() => setIsOpen(false)}></div>

      <div className={`mobile-nav-menu ${isOpen ? "open" : ""}`}>
        <div className="mobile-nav-header">
          <span className="mobile-nav-title">Sections</span>
          <button className="mobile-close-btn" onClick={() => setIsOpen(false)} aria-label="Close navigation">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mobile-nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`mobile-nav-link ${isActive(link.href) ? "active" : ""}`}
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
