import "./ads.css";

export default function SmartLinkCard({ href }) {
  if (!href) {
    return null;
  }

  return (
    <aside className="smartlink-card">
      <span className="smartlink-label">Sponsored Link</span>
      <h3>Special offers and trending deals</h3>
      <p>
        Interested readers ke liye ek optional sponsored destination. Yeh SEO-safe
        outbound link hai aur article flow ko interrupt nahi karta.
      </p>
      <a
        href={href}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className="smartlink-button"
      >
        Open sponsored page
      </a>
    </aside>
  );
}
