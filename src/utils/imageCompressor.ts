const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const TARGET_SIZE = 160;
const MAX_DATA_URL_BYTES = 30 * 1024;

function approximateDataUrlBytes(dataUrl: string): number {
  const base64Part = dataUrl.split(',')[1] ?? '';
  return Math.ceil((base64Part.length * 3) / 4);
}

async function loadImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function compressAvatarImage(file: File): Promise<{ dataUrl: string; approxKb: number }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido (JPG, PNG o WebP).');
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen pesa demasiado. Elige una foto menor a 15 MB.');
  }

  const loaded = await loadImageSource(file);

  try {
    const canvas = document.createElement('canvas');
    canvas.width = TARGET_SIZE;
    canvas.height = TARGET_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Tu navegador no permite procesar imágenes en este momento.');
    }

    // Center-crop square (object-fit: cover)
    const minSide = Math.min(loaded.width, loaded.height);
    const sx = Math.max(0, (loaded.width - minSide) / 2);
    const sy = Math.max(0, (loaded.height - minSide) / 2);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#FFF8EE';
    ctx.fillRect(0, 0, TARGET_SIZE, TARGET_SIZE);
    ctx.drawImage(loaded.source, sx, sy, minSide, minSide, 0, 0, TARGET_SIZE, TARGET_SIZE);

    const tryFormat = (mime: 'image/webp' | 'image/jpeg', qualities: number[]): string | null => {
      for (const q of qualities) {
        const result = canvas.toDataURL(mime, q);
        if (!result.startsWith(`data:${mime}`)) {
          return null;
        }
        if (approximateDataUrlBytes(result) <= MAX_DATA_URL_BYTES) {
          return result;
        }
      }
      const last = canvas.toDataURL(mime, qualities[qualities.length - 1] ?? 0.5);
      return last.startsWith(`data:${mime}`) ? last : null;
    };

    const webp = tryFormat('image/webp', [0.82, 0.72, 0.62, 0.5]);
    const finalUrl = webp ?? tryFormat('image/jpeg', [0.8, 0.68, 0.55, 0.42]);

    if (!finalUrl) {
      throw new Error('No se pudo comprimir la foto. Prueba con otra imagen.');
    }

    const bytes = approximateDataUrlBytes(finalUrl);
    return {
      dataUrl: finalUrl,
      approxKb: Math.max(1, Math.round(bytes / 1024)),
    };
  } finally {
    loaded.cleanup();
  }
}
