import { useEffect } from "react";
import { ScriptOnce } from "@tanstack/react-router";
import { LOGO_FORK_M, LOGO_LETTERS, LOGO_VIEWBOX } from "@/lib/logo";

/*
 * Runs while the page is being parsed, before anything is painted. The splash shows once
 * per visit, and never for reduced motion, links to a section, or without JavaScript.
 */
const SCRIPT = `try{if(!location.hash&&!sessionStorage.getItem("mm_splash")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.splash="on";sessionStorage.setItem("mm_splash","1")}}catch(e){}`;

export function SplashScreen() {
  useEffect(
    () => () => {
      // Coming back to this page from checkout must not replay it.
      delete document.documentElement.dataset["splash"];
    },
    [],
  );

  return (
    <>
      <ScriptOnce>{SCRIPT}</ScriptOnce>
      <div className="splash" aria-hidden="true">
        <svg viewBox={LOGO_VIEWBOX} className="splash-logo" fill="currentColor" fillRule="evenodd">
          <path className="splash-fork" d={LOGO_FORK_M} />
          {LOGO_LETTERS.map((d, i) => (
            <path
              key={i}
              className="splash-letter"
              style={{ animationDelay: `${0.5 + i * 0.07}s` }}
              d={d}
            />
          ))}
        </svg>
      </div>
    </>
  );
}
