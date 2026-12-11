// Ring sounds made with the Web Audio API (no audio files needed).
// "incoming": two-tone ring for the person being called.
// "outgoing": soft ring-back tone for the caller while waiting.

let ctx = null;
let timer = null;
let activeNodes = [];
let vibrating = false;

const getCtx = () => {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

const beep = (freqs, duration, volume) => {
  const audio = getCtx();
  if (!audio) return;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, audio.currentTime);
  gain.gain.linearRampToValueAtTime(volume, audio.currentTime + 0.02);
  gain.gain.setValueAtTime(volume, audio.currentTime + duration - 0.05);
  gain.gain.linearRampToValueAtTime(0, audio.currentTime + duration);
  gain.connect(audio.destination);

  freqs.forEach((f) => {
    const osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    osc.connect(gain);
    osc.start();
    osc.stop(audio.currentTime + duration);
    activeNodes.push(osc);
    osc.onended = () => {
      activeNodes = activeNodes.filter((n) => n !== osc);
    };
  });
};

export const playRingtone = (kind = "incoming") => {
  stopRingtone();
  const pattern =
    kind === "incoming"
      ? () => {
          beep([880, 660], 0.4, 0.18);
          setTimeout(() => beep([880, 660], 0.4, 0.18), 550);
          if (navigator.vibrate) vibrating = navigator.vibrate([400, 150, 400]) || vibrating;
        }
      : () => beep([440, 480], 1.2, 0.08);

  pattern();
  timer = setInterval(pattern, kind === "incoming" ? 2200 : 3500);
};

export const stopRingtone = () => {
  clearInterval(timer);
  timer = null;
  activeNodes.forEach((n) => {
    try {
      n.stop();
    } catch (e) {
      /* already stopped */
    }
  });
  activeNodes = [];
  if (vibrating && navigator.vibrate) navigator.vibrate(0);
  vibrating = false;
};
