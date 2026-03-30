"use client";

import { useState } from "react";

export default function ShareButtons({ title, url }) {
  const [instagramLabel, setInstagramLabel] = useState("Instagram");

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const whatsappUrl = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;

  const handleInstagramShare = async () => {
    const shareText = `${title} ${url}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: title,
          url,
        });
        setInstagramLabel("Shared");
        return;
      }

      await navigator.clipboard.writeText(shareText);
      setInstagramLabel("Link Copied");
      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    } catch {
      setInstagramLabel("Copy Failed");
    } finally {
      window.setTimeout(() => setInstagramLabel("Instagram"), 2200);
    }
  };

  return (
    <div className="share-buttons">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="share-btn whatsapp"
        aria-label="Share on WhatsApp"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.149-.198.297-.768.967-.941 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.787-1.479-1.761-1.652-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.149-.174.198-.298.298-.496.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.693.626.711.227 1.359.195 1.87.118.57-.085 1.758-.718 2.006-1.412.248-.694.248-1.289.173-1.412-.074-.124-.272-.198-.57-.347z" />
          <path d="M20.52 3.48A11.77 11.77 0 0 0 12.075 0C5.495 0 .148 5.347.145 11.928a11.9 11.9 0 0 0 1.62 6.007L0 24l6.23-1.635a11.9 11.9 0 0 0 5.845 1.487h.005c6.579 0 11.926-5.347 11.929-11.929a11.84 11.84 0 0 0-3.489-8.443zM12.08 21.87h-.004a9.9 9.9 0 0 1-5.036-1.378l-.361-.214-3.698.97.987-3.607-.235-.37a9.86 9.86 0 0 1-1.524-5.294C2.212 6.495 6.6 2.106 12.08 2.106c2.66.001 5.16 1.037 7.04 2.918a9.87 9.87 0 0 1 2.912 7.046c-.002 5.48-4.39 9.87-9.952 9.87z" />
        </svg>
        WhatsApp
      </a>

      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="share-btn facebook"
        aria-label="Share on Facebook"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
        Facebook
      </a>

      <button
        type="button"
        className="share-btn instagram"
        onClick={handleInstagramShare}
        aria-label="Share for Instagram"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.75A4 4 0 0 0 3.75 7.75v8.5a4 4 0 0 0 4 4h8.5a4 4 0 0 0 4-4v-8.5a4 4 0 0 0-4-4h-8.5zm8.875 1.313a1.063 1.063 0 1 1 0 2.125 1.063 1.063 0 0 1 0-2.125zM12 6.5A5.5 5.5 0 1 1 6.5 12 5.506 5.506 0 0 1 12 6.5zm0 1.75A3.75 3.75 0 1 0 15.75 12 3.754 3.754 0 0 0 12 8.25z" />
        </svg>
        {instagramLabel}
      </button>
    </div>
  );
}
