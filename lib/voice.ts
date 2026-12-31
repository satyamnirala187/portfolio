// Mr. Clock's voice. It never speaks before Sound On, and a line he has just said stays quiet for a while,
// so scrolling back and forth does not repeat it.
const QUIET_MS = 30_000;

let on = false;
const listeners = new Set<() => void>(); // every Sound On / Mute button
let line = "";
const saidAt = new Map<string, number>();

// `aloud` is false for a line he only goes back to.
export function setLine(next: string, aloud = true) {
  line = next;
  if (on && aloud && Date.now() - (saidAt.get(line) ?? -Infinity) > QUIET_MS) speak();
}

export const isOn = () => on;

export function onSound(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setSound(next: boolean) {
  on = next;
  listeners.forEach((listener) => listener());
  saidAt.clear();
  if (on) speak();
  else window.speechSynthesis?.cancel();
}

function speak() {
  // Some in-app browsers have no speech engine; the note still shows the line.
  if (!("speechSynthesis" in window)) return;
  saidAt.set(line, Date.now());
  speechSynthesis.cancel();
  // shortcut: browser voice, replace with the recorded Mr. Clock voice once it exists
  const voice = new SpeechSynthesisUtterance(line);
  voice.pitch = 1.8;
  voice.rate = 1.1;
  speechSynthesis.speak(voice);
}
