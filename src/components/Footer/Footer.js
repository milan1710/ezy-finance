import Link from "next/link";
import { PRIMARY_FINANCE_CATEGORIES, SITE_NAME } from "@/lib/config";
import "./footer.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="footer-logo">{SITE_NAME}</span>
            <p>
              {SITE_NAME} is a modern digital newsroom for stock market, IPO, crypto,
              banking, and business coverage in a clean, fast format.
            </p>
          </div>

          <div className="footer-column">
            <h3>Sections</h3>
            <Link href="/">Home</Link>
            <Link href="/category/stock-market">{PRIMARY_FINANCE_CATEGORIES[0]}</Link>
            <Link href="/category/ipo">{PRIMARY_FINANCE_CATEGORIES[1]}</Link>
            <Link href="/category/crypto">{PRIMARY_FINANCE_CATEGORIES[2]}</Link>
            <Link href="/category/business">{PRIMARY_FINANCE_CATEGORIES[3]}</Link>
            <Link href="/category/banking-finance">{PRIMARY_FINANCE_CATEGORIES[4]}</Link>
          </div>

          <div className="footer-column">
            <h3>Company</h3>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms-of-service">Terms</Link>
          </div>

          <div className="footer-column">
            <h3>Follow</h3>
            <div className="footer-socials">
              <a href="https://x.com/ezyfinance" target="_blank" rel="noopener noreferrer">
                X
              </a>
              <a href="https://www.linkedin.com/company/ezyfinance" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href="/feed.xml">RSS</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} {SITE_NAME}. All rights reserved.</p>
          <p>Built for fast, readable finance news.</p>
        </div>
      </div>
    </footer>
  );
}
