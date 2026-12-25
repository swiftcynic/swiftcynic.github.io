"use client";

import { useEffect } from "react";

// Next.js keeps the scroll position when the first element of the new page is
// the sticky nav (it is already "in view"), so reset it on each project page.
export default function ScrollToTop() {
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
