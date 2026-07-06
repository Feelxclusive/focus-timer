"use client";

import { useEffect } from "react";

/** Registers the service worker that makes the app installable and offline-capable. */
export default function SWRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register("/sw.js");
    }
  }, []);
  return null;
}
