"use client";

import { useEffect } from "react";

export default function SocialBarScript({ enabled, src }) {
  useEffect(() => {
    if (!enabled || !src || typeof document === "undefined") {
      return undefined;
    }

    const existing = document.querySelector(`script[data-social-bar="${src}"]`);
    if (existing) {
      return undefined;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.socialBar = src;
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [enabled, src]);

  return null;
}
