"use client";

import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const normalized = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(normalized);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

export default function PushNotificationButton({ className = "" }) {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState("default");
  const [loading, setLoading] = useState(false);
  const [isAutoAttempting, setIsAutoAttempting] = useState(false);

  useEffect(() => {
    const canUsePush =
      typeof window !== "undefined" &&
      "Notification" in window &&
      "serviceWorker" in navigator &&
      "PushManager" in window;

    setSupported(canUsePush);

    if (canUsePush) {
      setPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    if (!supported || permission !== "default") {
      return undefined;
    }

    const autoPromptDismissed = window.sessionStorage.getItem("push-auto-prompt-dismissed");

    if (autoPromptDismissed === "true") {
      return undefined;
    }

    const timer = window.setTimeout(async () => {
      setIsAutoAttempting(true);

      try {
        const nextPermission = await Notification.requestPermission();
        setPermission(nextPermission);
      } catch (error) {
        console.error("[Push] Auto prompt failed:", error);
      } finally {
        window.sessionStorage.setItem("push-auto-prompt-dismissed", "true");
        setIsAutoAttempting(false);
      }
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [supported, permission]);

  const subscribeToPush = async () => {
    if (!supported || loading) {
      return;
    }

    setLoading(true);

    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      let nextPermission = Notification.permission;

      if (nextPermission === "default") {
        nextPermission = await Notification.requestPermission();
      }

      setPermission(nextPermission);
      window.sessionStorage.setItem("push-auto-prompt-dismissed", "true");

      if (nextPermission !== "granted") {
        return;
      }

      const response = await fetch("/api/push/public-key");
      const data = await response.json();

      if (!response.ok || !data.publicKey) {
        throw new Error(data.error || "Push public key missing");
      }

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(data.publicKey),
        });
      }

      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription,
          userAgent: navigator.userAgent,
        }),
      });
    } catch (error) {
      console.error("[Push] Setup failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!supported) {
    return null;
  }

  const isActive = permission === "granted";
  const isBlocked = permission === "denied";
  const shouldHighlight = permission === "default" && !loading;
  const label = isActive
    ? "Alerts On"
    : isBlocked
      ? "Alerts Blocked"
      : loading || isAutoAttempting
        ? "Enabling..."
        : "Allow Alerts";

  return (
    <button
      type="button"
      className={`notification-btn ${isActive ? "is-active" : ""} ${shouldHighlight ? "is-attention" : ""} ${className}`.trim()}
      onClick={subscribeToPush}
      disabled={loading || isAutoAttempting}
      aria-label="Enable push notifications"
      title="Enable push notifications"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M15 17H20L18.595 15.595C18.22 15.22 18 14.711 18 14.182V10C18 7.239 15.761 5 13 5H11C8.239 5 6 7.239 6 10V14.182C6 14.711 5.79 15.22 5.405 15.595L4 17H9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M10 17C10 18.105 10.895 19 12 19C13.105 19 14 18.105 14 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
