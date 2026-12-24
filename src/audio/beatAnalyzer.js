export async function analyzeSong(file) {
  if (!file) {
    throw new Error("Please upload an audio file first.");
  }

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("This browser does not support audio analysis.");
  }

  const context = new AudioContextClass();

  try {
    const buffer = await file.arrayBuffer();
    const audio = await context.decodeAudioData(buffer);

    const sampleRate = audio.sampleRate;
    const channels = audio.numberOfChannels;
    const channelData = [];

    for (let c = 0; c < channels; c++) {
      channelData.push(audio.getChannelData(c));
    }

    const windowSize = Math.max(
      256,
      Math.floor(sampleRate * 0.05)
    );

    const energy = [];

    for (
      let start = 0;
      start < audio.length;
      start += windowSize
    ) {
      const end = Math.min(
        start + windowSize,
        audio.length
      );

      let sum = 0;
      let count = 0;

      for (let i = start; i < end; i++) {
        let sample = 0;

        for (let c = 0; c < channels; c++) {
          sample += channelData[c][i] || 0;
        }

        sample /= channels;
        sum += sample * sample;
        count++;
      }

      energy.push(
        Math.sqrt(sum / Math.max(1, count))
      );
    }

    const flux = energy.map((value, index) => {
      if (index === 0) return 0;

      return Math.max(
        0,
        value - energy[index - 1]
      );
    });

    const beats = [];
    const minGap = 0.28;
    const maxGap = 1.2;
    const frameSeconds = windowSize / sampleRate;

    for (let i = 3; i < flux.length - 3; i++) {
      const start = Math.max(0, i - 10);
      const end = Math.min(flux.length, i + 11);
      const nearby = flux.slice(start, end);

      const average =
        nearby.reduce((a, b) => a + b, 0) /
        Math.max(1, nearby.length);

      const peak = flux[i] > average * 1.35;

      const localMaximum =
        flux[i] >= flux[i - 1] &&
        flux[i] >= flux[i + 1];

      const time = i * frameSeconds;
      const previous = beats[beats.length - 1];

      const enoughGap =
        !previous || time - previous > minGap;

      const validGap =
        !previous || time - previous < maxGap;

      if (
        peak &&
        localMaximum &&
        enoughGap &&
        validGap
      ) {
        beats.push(Number(time.toFixed(3)));
      }
    }

    const intervals = [];

    for (let i = 1; i < beats.length; i++) {
      const gap = beats[i] - beats[i - 1];

      if (gap >= minGap && gap <= maxGap) {
        intervals.push(gap);
      }
    }

    intervals.sort((a, b) => a - b);

    const medianInterval = intervals.length
      ? intervals[Math.floor(intervals.length / 2)]
      : 0;

    const bpm = medianInterval
      ? Math.round(60 / medianInterval)
      : 0;

    const averageEnergy =
      energy.reduce((a, b) => a + b, 0) /
      Math.max(1, energy.length);

    return {
      duration: audio.duration,
      bpm,
      beats,
      beatCount: beats.length,
      energy: Number(averageEnergy.toFixed(4)),
      sampleRate,
      analyzed: true
    };
  } finally {
    await context.close();
  }
}
