"use client";

import { useEffect } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Registers the service worker that makes the app installable and offline-capable. */
export default function SWRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register(`${basePath}/sw.js`, { scope: `${basePath}/` });
    }
  }, []);
  return null;
}
