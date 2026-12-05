type Input = 'microphone' | 'camera';

function failureMessage(input: Input, cause: unknown) {
  const name = cause && typeof cause === 'object' && 'name' in cause ? cause.name : '';
  const label = input === 'camera' ? 'Camera' : 'Microphone';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return `${label} access is blocked. Allow it in site permissions and your system privacy settings, then retry.`;
    case 'NotFoundError':
    case 'OverconstrainedError':
      return `This browser could not find a usable ${input}. Connect or enable one, then retry.`;
    case 'NotReadableError':
    case 'AbortError':
      return `The browser could not open your ${input}. Close other apps using it and retry.`;
    default:
      return `${label} setup failed. Check the selected device in browser settings and retry.`;
  }
}

export async function checkInputs(devices: MediaDevices, stream: MediaStream, current: () => boolean, checking: (input: Input) => void) {
  // Check separately so a missing camera does not look like a mic permission error.
  for (const input of ['microphone', 'camera'] as const) {
    checking(input);
    const constraints = input === 'camera'
      ? {video: {width: {ideal: 640}, height: {ideal: 360}}}
      : {audio: {echoCancellation: true, noiseSuppression: true}};
    let capture: MediaStream;
    try {
      capture = await devices.getUserMedia(constraints);
    } catch (cause) {
      throw new Error(failureMessage(input, cause));
    }
    if (!current()) {
      capture.getTracks().forEach(track => track.stop());
      return false;
    }
    capture.getTracks().forEach(track => stream.addTrack(track));
  }
  return true;
}
