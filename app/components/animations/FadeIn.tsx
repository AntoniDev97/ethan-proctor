"use client";

import * as motion from "motion/react-client";
import { ReactNode } from "react";

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  priority?: boolean;
}

// Marks the wrapper data-loaded once the image inside it has loaded (straight away if it
// already has, e.g. from the browser cache). Set on the DOM directly, outside React's props,
// so it never causes a hydration mismatch or gets reset by a re-render.
const revealWhenLoaded = (el: HTMLDivElement | null) => {
  if (!el) return;
  const img = el.querySelector("img");
  const reveal = () => el.setAttribute("data-loaded", "");
  if (!img || img.complete) {
    reveal();
    return;
  }
  img.addEventListener("load", reveal, { once: true });
  img.addEventListener("error", reveal, { once: true });
  return () => {
    img.removeEventListener("load", reveal);
    img.removeEventListener("error", reveal);
  };
};

const FadeIn = ({ children, className = "", delay = 0, priority = false }: FadeInProps) => {
  // Above-the-fold content (hero images) fades in with CSS rather than through the
  // animation library. The fade waits for the image to load: otherwise, on a first
  // visit it plays over an empty box while the image is still downloading, and the
  // image then pops in once the fade is already over.
  if (priority) {
    return (
      <div
        ref={revealWhenLoaded}
        className={`motion-safe:not-data-loaded:opacity-0 motion-safe:data-loaded:animate-fade-up ${className}`}
        style={delay ? { animationDelay: `${delay}s` } : undefined}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default FadeIn;
