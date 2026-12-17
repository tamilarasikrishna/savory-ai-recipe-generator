const MAX_IMAGE_DIMENSION = 1400;
const JPEG_QUALITY = 0.86;

export async function fileToResizedDataUrl(file: File): Promise<{
  dataUrl: string;
  mimeType: string;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await imageUrlToResizedDataUrl(objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function imageUrlToResizedDataUrl(url: string): Promise<{
  dataUrl: string;
  mimeType: string;
}> {
  const img = await loadImage(url);
  const { width, height } = fitDimensions(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    MAX_IMAGE_DIMENSION,
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not process image in your browser.");
  }

  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  return { dataUrl, mimeType: "image/jpeg" };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the selected image."));
    img.src = src;
  });
}

function fitDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width: Math.max(1, width), height: Math.max(1, height) };
  }
  const ratio = width > height ? maxDimension / width : maxDimension / height;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export function formatScaledAmount(
  baseAmount: number,
  baseServings: number,
  targetServings: number,
  unit: string,
  fallbackDisplay: string,
): string {
  if (!baseAmount || baseAmount <= 0 || baseServings <= 0) {
    return fallbackDisplay;
  }

  const scaled = (baseAmount * targetServings) / baseServings;
  const rounded = Math.round(scaled * 100) / 100;

  const formattedNumber = formatFriendlyFraction(rounded);
  return unit ? `${formattedNumber} ${unit}` : formattedNumber;
}

function formatFriendlyFraction(value: number): string {
  const whole = Math.floor(value);
  const frac = value - whole;

  const fractions: Array<[number, string]> = [
    [0.25, "1/4"],
    [0.33, "1/3"],
    [0.5, "1/2"],
    [0.67, "2/3"],
    [0.75, "3/4"],
  ];

  for (const [target, label] of fractions) {
    if (Math.abs(frac - target) < 0.06) {
      return whole > 0 ? `${whole} ${label}` : label;
    }
  }

  if (Math.abs(frac) < 0.05) {
    return String(whole);
  }
  if (Math.abs(frac - 1) < 0.05) {
    return String(whole + 1);
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "");
}
