"use client";

import { useSyncExternalStore } from "react";
import { isOn, onSound, setSound } from "@/lib/voice";

export function SoundToggle() {
  const on = useSyncExternalStore(onSound, isOn, () => false);

  return (
    <button type="button" onClick={() => setSound(!on)} data-tip="This is my voice. Sound On reads my notes aloud, and Mute stops me at once." className="min-h-11 min-w-14 text-right text-[0.8125rem] max-[359px]:text-xs sm:min-w-16 font-medium underline decoration-manila decoration-2 underline-offset-4 hover:decoration-maroon sm:text-sm">
      {on ? "Mute" : "Sound On"}
    </button>
  );
}
