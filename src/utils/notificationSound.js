let audioContext;

const getAudioContext = () => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return null;

  audioContext ||= new AudioContext();
  return audioContext;
};

export const playNotificationSound = async () => {
  const context = getAudioContext();

  if (!context) return;
  if (context.state === 'suspended') await context.resume();

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startTime = context.currentTime;

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(660, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(880, startTime + 0.12);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.08, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.2);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.21);
};
