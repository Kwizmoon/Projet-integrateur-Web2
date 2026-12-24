import { hud } from './hud';

const music = new Audio('/Arcade_Music.mp3');
music.loop = true;

export const sounds = {
  death: new Audio('/boop.mp3'),
  levelUp: new Audio('/levelup.mp3'),
  upgrade: new Audio('/upgrade.mp3'),
  potion: new Audio('/potions.mp3'),
  gameOver: new Audio('/gameOver.mp3'),
};

export function startMusic() {
  if (music.paused) music.play().catch((e) => console.log(e));
}
export function stopMusic() { music.pause(); }
export function restartMusic() { music.currentTime = 0; startMusic(); }
export function updateVolume() { music.volume = 0.3 * hud.volume; }

export function playSound(base: HTMLAudioElement, volume = 0.6, startAt = 0) {
  try {
    const son = base.cloneNode() as HTMLAudioElement;
    son.volume = Math.min(1, volume * hud.volume);
    son.currentTime = startAt;
    son.play()?.catch((e) => console.log(e));
  } catch (e) {
    console.log(e);
  }
}