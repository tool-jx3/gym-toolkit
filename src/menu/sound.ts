/** 跟著做的聲音：嗶聲用 Web Audio 現做；念出來用瀏覽器內建的語音。 */
import type { Sound } from './model';

let ctx: AudioContext | null = null;
/** 手機要在按下按鈕的當下打開聲音，之後才放得出來 */
export function wakeSound(sound: Sound): void {
  if (sound === 'off') return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    /* 沒有聲音照樣能做 */
  }
}
export function beep(long = false): void {
  if (ctx?.state !== 'running') return;
  const at = ctx.currentTime;
  const tone = ctx.createOscillator();
  const gain = ctx.createGain();
  const last = long ? 0.45 : 0.12;
  tone.frequency.value = long ? 880 : 620;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.25, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + last);
  tone.connect(gain).connect(ctx.destination);
  tone.start(at);
  tone.stop(at + last + 0.02);
}
export const canSpeak = (): boolean => typeof speechSynthesis !== 'undefined';
export function speak(text: string): void {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-TW';
  u.voice = speechSynthesis.getVoices().find((v) => /^zh[-_]TW/i.test(v.lang)) ?? null;
  speechSynthesis.speak(u);
}
export const hush = (): void => {
  if (canSpeak()) speechSynthesis.cancel();
};
