"use client";

import { useEffect, useRef, useState } from "react";
import "./ads.css";

function getSlotClassName(slotClassName) {
  return ["ad-slot", slotClassName].filter(Boolean).join(" ");
}

export default function AdsterraBanner({
  placement,
  slotClassName = "",
  wrapperClassName = "",
  label = "Sponsored",
  stickyMobile = false,
  viewport = "all",
}) {
  const containerRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const slotStyle = {
    "--ad-width": `${placement.width}px`,
    "--ad-height": `${placement.height}px`,
  };

  useEffect(() => {
    if (!placement?.key || !containerRef.current) {
      return undefined;
    }

    let cancelled = false;
    const hostElement = containerRef.current;
    hostElement.innerHTML = "";

    if (typeof window === "undefined") {
      return undefined;
    }

    window.__adsterraQueue = window.__adsterraQueue || Promise.resolve();

    window.__adsterraQueue = window.__adsterraQueue.then(
      () =>
        new Promise((resolve) => {
          if (!hostElement || cancelled) {
            resolve();
            return;
          }

          const observer = new MutationObserver(() => {
            if (hostElement.querySelector("iframe")) {
              if (!cancelled) {
                setStatus("ready");
              }
              observer.disconnect();
            }
          });

          observer.observe(hostElement, {
            childList: true,
            subtree: true,
          });

          const configScript = document.createElement("script");
          configScript.type = "text/javascript";
          configScript.text = `
            atOptions = {
              'key' : '${placement.key}',
              'format' : '${placement.format}',
              'height' : ${placement.height},
              'width' : ${placement.width},
              'params' : {}
            };
          `;

          const invokeScript = document.createElement("script");
          invokeScript.type = "text/javascript";
          invokeScript.src = `https://www.highperformanceformat.com/${placement.key}/invoke.js`;
          invokeScript.async = false;

          const finish = () => {
            window.setTimeout(() => {
              observer.disconnect();

              if (!cancelled && !hostElement.querySelector("iframe")) {
                setStatus("failed");
              }

              resolve();
            }, 1800);
          };

          invokeScript.onload = finish;
          invokeScript.onerror = finish;

          hostElement.appendChild(configScript);
          hostElement.appendChild(invokeScript);
        })
    );

    return () => {
      cancelled = true;
      if (hostElement) {
        hostElement.innerHTML = "";
      }
    };
  }, [placement]);

  return (
    <div
      className={[
        "ad-shell",
        viewport === "desktop" ? "ad-shell-desktop-only" : "",
        viewport === "mobile" ? "ad-shell-mobile-only" : "",
        stickyMobile ? "ad-shell-sticky-mobile" : "",
        wrapperClassName,
      ]
        .filter(Boolean)
        .join(" ")}
      data-ad-status={status}
      data-placement={placement.id}
    >
      <div className="ad-shell-header">
        <span>{label}</span>
      </div>
      <div
        ref={containerRef}
        className={getSlotClassName(slotClassName)}
        style={slotStyle}
      />
    </div>
  );
}
