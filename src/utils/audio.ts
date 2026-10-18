// ============================================================
// CODE TO WAKE — Native Audio & Haptic Sound Player Service
// Powered by react-native-sound (Android res/raw & iOS MainBundle)
// ============================================================
import { Vibration, Platform } from 'react-native';
import Sound from 'react-native-sound';

// Enable audio playback even if hardware switch is set to silent
Sound.setCategory('Playback', true);

let activeSoundInstance: Sound | null = null;
let vibrationInterval: any = null;

// Map user alarm sound options to resource filenames in res/raw
const ALARM_SOUND_FILES: Record<string, string> = {
  default: 'alarm_default.wav',
  digital: 'alarm_digital.wav',
  gentle: 'alarm_gentle.wav',
  intense: 'alarm_intense.wav',
  classic: 'alarm_classic.wav',
};

export const SoundPlayer = {
  /**
   * Play an alarm sound on loop with volume and vibration until stopped.
   */
  async playAlarmSound(
    soundType: string = 'default',
    volume: number = 80,
    enableVibration: boolean = true
  ) {
    // 1. Stop any previously active sound/vibration first
    await this.stopAlarmSound();

    const fileName = ALARM_SOUND_FILES[soundType] || ALARM_SOUND_FILES.default;
    const normVolume = Math.max(0.1, Math.min(1.0, volume / 100));

    // 2. Play native audio via react-native-sound
    try {
      const sound = new Sound(fileName, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.warn('[SoundPlayer] Failed to load sound:', fileName, error);
          return;
        }

        activeSoundInstance = sound;
        sound.setVolume(normVolume);
        // -1 loops indefinitely until stopped
        sound.setNumberOfLoops(-1);
        sound.play((success) => {
          if (!success) {
            console.warn('[SoundPlayer] Playback finished due to audio decode error');
          }
        });
      });
    } catch (err) {
      console.warn('[SoundPlayer] Exception loading native sound:', err);
    }

    // 3. Trigger continuous vibration pattern
    if (enableVibration) {
      try {
        if (Platform.OS === 'android' || Platform.OS === 'ios') {
          // Vibration pattern: 600ms vibrate, 300ms pause
          Vibration.vibrate([600, 300, 600, 300, 600, 300], true);
        }
      } catch (err) {
        console.warn('[SoundPlayer] Vibration error:', err);
      }
    }
  },

  /**
   * Stop alarm playback immediately and release audio resources.
   */
  async stopAlarmSound() {
    // 1. Stop vibration
    try {
      Vibration.cancel();
      if (vibrationInterval) {
        clearInterval(vibrationInterval);
        vibrationInterval = null;
      }
    } catch {
      // Ignore
    }

    // 2. Stop and release active Sound instance
    if (activeSoundInstance) {
      try {
        const soundToRelease = activeSoundInstance;
        activeSoundInstance = null;
        soundToRelease.stop(() => {
          soundToRelease.release();
        });
      } catch (err) {
        console.warn('[SoundPlayer] Error releasing sound:', err);
        activeSoundInstance = null;
      }
    }
  },
};
