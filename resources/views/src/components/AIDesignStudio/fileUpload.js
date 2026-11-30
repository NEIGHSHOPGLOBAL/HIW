/**
 * Web-only file picking helpers. Deliberately avoids expo-image-picker (native
 * module not installed) in favour of a plain hidden <input type="file"> — this
 * flow targets web first per project instructions.
 */

import { Platform } from 'react-native';

/** Opens a native browser file picker and resolves with the chosen File. */
export function pickWebFile(accept = 'image/jpeg,image/png,image/webp') {
  return new Promise((resolve, reject) => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      reject(new Error('File picking is only supported on web in this build.'));
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';

    const cleanup = () => {
      if (input.parentNode) input.parentNode.removeChild(input);
    };

    input.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      cleanup();
      if (file) resolve(file);
      else reject(new Error('No file selected'));
    };

    document.body.appendChild(input);
    input.click();
  });
}

/** Fetches a remote image (e.g. a sample room) and returns it as a Blob. */
export async function blobFromUrl(url, filename = 'sample.jpg') {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Could not load sample image');
  const blob = await res.blob();
  return { blob, filename };
}
