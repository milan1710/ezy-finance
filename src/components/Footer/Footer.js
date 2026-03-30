import Link from "next/link";
import "./footer.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="footer-logo">Ezy News</span>
            <p>
              Ezy News is a modern digital newsroom for breaking stories, India headlines,
              world affairs, technology, business, and sports coverage in a clean, fast format.
            </p>
          </div>

          <div className="footer-column">
            <h3>Sections</h3>
            <Link href="/">Home</Link>
            <Link href="/category/india">India</Link>
            <Link href="/category/world">World</Link>
            <Link href="/category/tech">Tech</Link>
            <Link href="/category/business">Business</Link>
            <Link href="/category/sports">Sports</Link>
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
              <a href="https://twitter.com/ezydigital" target="_blank" rel="noopener noreferrer">
                X
              </a>
              <a href="https://www.linkedin.com/company/ezydigital" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href="/feed.xml">RSS</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Ezy News. All rights reserved.</p>
          <p>Built for fast, readable news.</p>
        </div>
      </div>
    </footer>
  );
}
