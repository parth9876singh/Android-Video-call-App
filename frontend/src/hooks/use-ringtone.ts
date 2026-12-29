import { useEffect } from 'react';
import { Vibration } from 'react-native';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';

const RINGTONE_ASSET = require('../../assets/sounds/ringtone.wav');
const DIALTONE_ASSET = require('../../assets/sounds/dialtone.wav');

export function useCallSound(
  type: 'incoming' | 'outgoing',
  active: boolean,
) {
  const player = useAudioPlayer(
    type === 'incoming' ? RINGTONE_ASSET : DIALTONE_ASSET,
  );

  useEffect(() => {
    if (!active) {
      try {
        player.pause();
      } catch {
        // Ignore if player already released
      }
      Vibration.cancel();
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: false,
        });
        if (cancelled) return;
        player.loop = true;
        player.play();
      } catch {
        // Ignore audio focus errors
      }
    })();

    if (type === 'incoming') {
      Vibration.vibrate([0, 500, 1000], true);
    }

    return () => {
      cancelled = true;
      Vibration.cancel();
      try {
        player.pause();
      } catch {
        // Ignore
      }
    };
  }, [active, player, type]);
}
