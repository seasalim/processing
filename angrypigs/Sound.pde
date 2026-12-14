import javax.sound.sampled.*;

// Create three short arcade chirps on demand. The game also runs without audio.
Clip[] tones = new Clip[3];
boolean muted = false;

void playTone(int cue) {
  if (muted) return;

  try {
    if (tones[cue] == null) {
      int[] starts = { 330, 900, 300 };
      int[] ends = { 880, 500, 70 };
      int[] lengths = { 5200, 1400, 9600 };
      byte[] pcm = new byte[lengths[cue]];
      float phase = 0;

      for (int i = 0; i < pcm.length; i++) {
        float t = (float)i / pcm.length;
        phase += TWO_PI * lerp(starts[cue], ends[cue], t) / 22050;
        pcm[i] = (byte)(sin(phase) * 32 * (1 - t));
      }

      Clip clip = AudioSystem.getClip();
      clip.open(new AudioFormat(22050, 8, 1, true, false), pcm, 0, pcm.length);
      tones[cue] = clip;
    }

    tones[cue].stop();
    tones[cue].setFramePosition(0);
    tones[cue].start();
  } catch (LineUnavailableException | IllegalArgumentException ex) {
    muted = true;
    println("Audio unavailable. Continuing silently.");
  }
}
