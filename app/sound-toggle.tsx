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
    <button type="button" onClick={toggle} className="btn min-w-20 px-2.5 text-[0.8125rem] sm:min-w-26 sm:px-5 sm:text-sm">
      {on ? "Mute" : "Sound On"}
    </button>
  );
}
