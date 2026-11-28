import { createAudioPlayer, setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect } from 'react';
import { soundFiles, type SoundId } from '../data/content';

let modeSet = false;
export function ensureAudioMode() {
  if (modeSet) return;
  modeSet = true;
  // Meditation audio should play with the ringer switch on silent and keep going when the screen locks.
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
}

/** A looping ambient player. Start/stop it with `playing`. */
export function useAmbient(id: SoundId | null, playing: boolean, volume = 0.6) {
  const player = useAudioPlayer(id ? soundFiles[id] : null);

  useEffect(() => {
    ensureAudioMode();
    player.loop = true;
  }, [player]);

  useEffect(() => {
    player.volume = volume;
  }, [player, volume]);

  useEffect(() => {
    if (!id) return;
    if (playing) player.play();
    else player.pause();
  }, [player, playing, id]);

  return player;
}

/** Plays the meditation bell once. */
export function ringBell() {
  ensureAudioMode();
  const p = createAudioPlayer(soundFiles.bell);
  p.volume = 0.9;
  p.play();
  setTimeout(() => p.remove(), 8000);
}
