"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_FINANCE_CATEGORIES, SITE_NAME } from "@/lib/site";
import { generateBlogUrlFromBlog } from "@/utils/slugify";
import PushNotificationButton from "@/components/PushNotificationButton/PushNotificationButton";
import "./navbar.css";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blog" },
  { href: "/category/stock-market", label: PRIMARY_FINANCE_CATEGORIES[0] },
  { href: "/category/ipo", label: PRIMARY_FINANCE_CATEGORIES[1] },
  { href: "/category/crypto", label: PRIMARY_FINANCE_CATEGORIES[2] },
  { href: "/category/business", label: PRIMARY_FINANCE_CATEGORIES[3] },
  { href: "/category/banking-finance", label: "Banking" },
];

function writeGoogleTranslateCookie(value, maxAge = 31536000) {
  const hostname = window.location.hostname;
  const parts = hostname.split(".");
  const rootDomain =
    parts.length > 2 ? `.${parts.slice(-2).join(".")}` : `.${hostname}`;

  document.cookie = `googtrans=${value};path=/;max-age=${maxAge}`;
  document.cookie = `googtrans=${value};domain=${hostname};path=/;max-age=${maxAge}`;
  document.cookie = `googtrans=${value};domain=${rootDomain};path=/;max-age=${maxAge}`;
}

function clearGoogleTranslateCookie() {
  writeGoogleTranslateCookie("", 0);
}

function formatTickerDate(dateString) {
  if (!dateString) return "";

  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function Navbar({ latestHeadlines = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [language, setLanguage] = useState(() => {
    if (typeof window === "undefined") {
      return "en";
    }

    const savedLanguage = window.localStorage.getItem("site-language");
    return savedLanguage === "hi" ? "hi" : "en";
  });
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

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) {
        return;
      }

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi",
          autoDisplay: false,
        },
        "google_translate_element"
      );
    };

    if (!document.getElementById("google-translate-script")) {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit?.();
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (language === "hi") {
      writeGoogleTranslateCookie("/en/hi");
    } else {
      clearGoogleTranslateCookie();
    }
  }, [language]);

  const applyLanguage = (nextLanguage) => {
    if (nextLanguage === language) {
      return;
    }

    setLanguage(nextLanguage);
    window.localStorage.setItem("site-language", nextLanguage);

    if (nextLanguage === "hi") {
      writeGoogleTranslateCookie("/en/hi");
    } else {
      clearGoogleTranslateCookie();
    }

    window.location.reload();
  };

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <PushNotificationButton />

      <nav className={`navbar ${isScrolled ? "navbar-scrolled" : ""}`}>
        <div className="top-strip">
          <div className="container top-strip-inner">
            <div className="live-pill">
              <span className="live-dot"></span>
              <span>Live</span>
            </div>

            <div className="top-strip-ticker" aria-label="Latest headlines">
              <div className="top-strip-track">
                {latestHeadlines.length
                  ? [...latestHeadlines, ...latestHeadlines].map((headline, index) => (
                      <Link
                        key={`${headline._id || headline.slug || headline.title}-${index}`}
                        href={generateBlogUrlFromBlog(headline)}
                        className="ticker-link"
                      >
                        <span className="ticker-tag">Latest</span>
                        <span className="ticker-title">{headline.title}</span>
                        <span className="ticker-date">
                          {formatTickerDate(headline.updatedAt || headline.publishedAt || headline.createdAt)}
                        </span>
                      </Link>
                    ))
                  : (
                    <span className="ticker-fallback">
                      Stock market, IPO, crypto, banking, and business headlines.
                    </span>
                  )}
              </div>
            </div>
          </div>
        </div>

        <div className="navbar-container">
          <Link href="/" className="navbar-logo" aria-label={`${SITE_NAME} home`}>
            <span className="logo-mark">E</span>
            <div className="logo-copy">
              <span className="logo-text">{SITE_NAME}</span>
              <span className="logo-tag">Finance headlines</span>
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
            <div className="language-toggle" aria-label="Language switcher">
              <button
                type="button"
                className={`language-btn ${language === "en" ? "active" : ""}`}
                onClick={() => applyLanguage("en")}
              >
                Hinglish
              </button>
              <button
                type="button"
                className={`language-btn ${language === "hi" ? "active" : ""}`}
                onClick={() => applyLanguage("hi")}
              >
                Hindi
              </button>
            </div>
            <PushNotificationButton />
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
          <PushNotificationButton className="mobile-push-btn" />
          <div className="mobile-language-toggle">
            <button
              type="button"
              className={`mobile-language-btn ${language === "en" ? "active" : ""}`}
              onClick={() => applyLanguage("en")}
            >
              Hinglish
            </button>
            <button
              type="button"
              className={`mobile-language-btn ${language === "hi" ? "active" : ""}`}
              onClick={() => applyLanguage("hi")}
            >
              Hindi
            </button>
          </div>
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

      <div id="google_translate_element" className="google-translate-anchor" />
    </>
  );
}
