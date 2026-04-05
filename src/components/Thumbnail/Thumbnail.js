"use client";

import Image from "next/image";
import { useState } from "react";
import "./thumbnail.css";

export default function Thumbnail({ title, imageUrl, priority = false }) {
  const value = String(imageUrl || "").trim();
  let sanitizedImageUrl = "";

  if (!value) {
    sanitizedImageUrl = "";
  } else if (value.startsWith("/")) {
    sanitizedImageUrl = value;
  } else {
    try {
      const parsed = new URL(value);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        sanitizedImageUrl = parsed.toString();
      }
    } catch {
      sanitizedImageUrl = "";
    }
  }
  const [hasError, setHasError] = useState(false);

  if (!sanitizedImageUrl || hasError) {
    return (
      <div className="thumbnail-container thumbnail-fallback" aria-label={title}>
        <div className="thumbnail-fallback-copy">
          <span className="thumbnail-fallback-eyebrow">Ezy Finance Blog</span>
          <strong>{title}</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="thumbnail-container">
      {sanitizedImageUrl.startsWith("/") ? (
        <Image
          src={sanitizedImageUrl}
          alt={title}
          className="thumbnail-image"
          fill
          sizes="(max-width: 768px) 100vw, 720px"
          priority={priority}
          onError={() => setHasError(true)}
        />
      ) : (
        // External admin-provided URLs can be from arbitrary hosts, so we intentionally bypass Next image optimization here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={sanitizedImageUrl}
          alt={title}
          className="thumbnail-image"
          loading={priority ? "eager" : "lazy"}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
