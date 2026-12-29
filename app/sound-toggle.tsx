"use client";

import { useState } from "react";
import { setSound } from "@/lib/voice";

export function SoundToggle() {
  const [on, setOn] = useState(false);

  function toggle() {
    setSound(!on);
    setOn(!on);
  }

  return (
    <button type="button" onClick={toggle} className="min-h-11 min-w-14 text-right text-[0.8125rem] max-[359px]:text-xs sm:min-w-16 font-medium underline decoration-manila decoration-2 underline-offset-4 hover:decoration-maroon sm:text-sm">
      {on ? "Mute" : "Sound On"}
    </button>
  );
}
