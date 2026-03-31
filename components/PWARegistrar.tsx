"use client";

import { useEffect } from "react";

export function PWARegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // A failed registration should not block the rest of the app.
    });
  }, []);

  return null;
}
