export function base64ToBytes(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function decodePcmAudio(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): AudioBuffer {
  // Ensure the byte length is even because Int16Array requires a multiple of 2
  let alignedData = data;
  if (data.byteLength % 2 !== 0) {
    alignedData = data.subarray(0, data.byteLength - 1);
  }

  const dataInt16 = new Int16Array(alignedData.buffer, alignedData.byteOffset, alignedData.length / 2);
  const frameCount = dataInt16.length / numChannels;
  
  // Create an AudioBuffer with the specific sample rate of the source audio (Gemini uses 24000Hz)
  // The browser will handle resampling this buffer to the hardware sample rate during playback.
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Convert 16-bit PCM to float [-1.0, 1.0]
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}