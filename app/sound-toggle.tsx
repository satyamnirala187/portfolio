"use client";

import { useState } from "react";

export function SoundToggle({ line }: { line: string }) {
  const [on, setOn] = useState(false);

  function toggle() {
    // Some in-app browsers have no speech engine; the bubble text still says the line.
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      if (!on) {
        // shortcut: browser voice, replace with the recorded Mr. Clock voice once it exists
        const voice = new SpeechSynthesisUtterance(line);
        voice.pitch = 1.8;
        voice.rate = 1.1;
        speechSynthesis.speak(voice);
      }
    }
    setOn(!on);
  }

  return (
    <button type="button" onClick={toggle} className="min-h-11 min-w-14 text-right text-[0.8125rem] max-[359px]:text-xs sm:min-w-16 font-medium underline decoration-manila decoration-2 underline-offset-4 hover:decoration-maroon sm:text-sm">
      {on ? "Mute" : "Sound On"}
    </button>
  );
}
