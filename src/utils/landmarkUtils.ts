import { ExpressionEstimate } from '../types';

export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface FaceMetrics {
  center: Point2D;          // Face center position in pixel coordinates
  leftEye: Point2D;         // Left eye position
  rightEye: Point2D;        // Right eye position
  noseBridge: Point2D;      // Nose bridge center
  forehead: Point2D;        // Forehead top landmark
  chin: Point2D;            // Chin bottom landmark
  leftTemple: Point2D;      // Left edge of face
  rightTemple: Point2D;     // Right edge of face
  width: number;            // Face width (distance between temples)
  height: number;           // Face height (distance between forehead and chin)
  rotationAngleRad: number; // Face roll angle in radians
  rotationAngleDeg: number; // Face roll angle in degrees
}

// Key MediaPipe Face Landmarker Indices
export const LANDMARK_INDEX = {
  FOREHEAD: 10,
  CHIN: 152,
  LEFT_EYE_OUTER: 33,
  LEFT_EYE_INNER: 133,
  RIGHT_EYE_INNER: 362,
  RIGHT_EYE_OUTER: 263,
  NOSE_BRIDGE: 6,
  NOSE_TIP: 1,
  LEFT_TEMPLE: 234,
  RIGHT_TEMPLE: 454,
  LIPS_TOP: 13,
  LIPS_BOTTOM: 14,
};

// Calculate 2D face metrics from 3D raw landmarks
export function calculateFaceMetrics(
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number
): FaceMetrics {
  const toStage = (l: Point3D): Point2D => ({
    x: l.x * stageWidth,
    y: l.y * stageHeight,
  });

  const forehead = toStage(landmarks[LANDMARK_INDEX.FOREHEAD]);
  const chin = toStage(landmarks[LANDMARK_INDEX.CHIN]);
  const leftEye = {
    x: (landmarks[LANDMARK_INDEX.LEFT_EYE_OUTER].x + landmarks[LANDMARK_INDEX.LEFT_EYE_INNER].x) / 2 * stageWidth,
    y: (landmarks[LANDMARK_INDEX.LEFT_EYE_OUTER].y + landmarks[LANDMARK_INDEX.LEFT_EYE_INNER].y) / 2 * stageHeight,
  };
  const rightEye = {
    x: (landmarks[LANDMARK_INDEX.RIGHT_EYE_OUTER].x + landmarks[LANDMARK_INDEX.RIGHT_EYE_INNER].x) / 2 * stageWidth,
    y: (landmarks[LANDMARK_INDEX.RIGHT_EYE_OUTER].y + landmarks[LANDMARK_INDEX.RIGHT_EYE_INNER].y) / 2 * stageHeight,
  };
  const noseBridge = toStage(landmarks[LANDMARK_INDEX.NOSE_BRIDGE]);
  const leftTemple = toStage(landmarks[LANDMARK_INDEX.LEFT_TEMPLE]);
  const rightTemple = toStage(landmarks[LANDMARK_INDEX.RIGHT_TEMPLE]);

  // Center is the midpoint of eyes & nose/mouth axis
  const center = {
    x: (leftEye.x + rightEye.x + noseBridge.x) / 3,
    y: (leftEye.y + rightEye.y + noseBridge.y + forehead.y + chin.y) / 5,
  };

  const dx = rightEye.x - leftEye.x;
  const dy = rightEye.y - leftEye.y;
  const rotationAngleRad = Math.atan2(dy, dx);
  const rotationAngleDeg = (rotationAngleRad * 180) / Math.PI;

  const width = Math.hypot(rightTemple.x - leftTemple.x, rightTemple.y - leftTemple.y);
  const height = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);

  return {
    center,
    leftEye,
    rightEye,
    noseBridge,
    forehead,
    chin,
    leftTemple,
    rightTemple,
    width,
    height,
    rotationAngleRad,
    rotationAngleDeg,
  };
}

// Exponential Moving Average (EMA) smoothing for stable face tracking
export function smoothLandmarks(
  previous: Point3D[] | null,
  current: Point3D[],
  smoothFactorPercent: number
): Point3D[] {
  if (!previous || previous.length !== current.length) {
    return current.map(p => ({ ...p }));
  }

  // smoothFactor 10% - 90% => alpha 0.1 - 0.9
  // Higher factor = stronger smoothing (slower response, less jitter)
  const alpha = 1 - (smoothFactorPercent / 100) * 0.85;

  return current.map((curr, i) => {
    const prev = previous[i];
    return {
      x: prev.x + (curr.x - prev.x) * alpha,
      y: prev.y + (curr.y - prev.y) * alpha,
      z: prev.z + (curr.z - prev.z) * alpha,
    };
  });
}

// Process image to auto-key white backgrounds and extract visible bounding box using flood-fill
export function processMaskImageKeying(
  img: HTMLImageElement,
  autoRemoveWhite: boolean,
  whiteThreshold: number = 210
): { canvas: HTMLCanvasElement; bounds: { x: number; y: number; w: number; h: number } } {
  const canvas = document.createElement('canvas');
  const width = img.naturalWidth || img.width || 500;
  const height = img.naturalHeight || img.height || 600;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { canvas, bounds: { x: 0, y: 0, w: width, h: height } };

  ctx.drawImage(img, 0, 0, width, height);

  if (autoRemoveWhite) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Helper: test if pixel at (x,y) is near-white background
    const isWhitePixel = (x: number, y: number) => {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 10) return false;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      return r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold;
    };

    // Border-connected Flood Fill: removes outer white background WITHOUT touching internal white eyes/lenses
    const visited = new Uint8Array(width * height);
    const queue: number[] = [];

    // Initialize flood fill queue with border pixels matching white background
    for (let x = 0; x < width; x++) {
      if (isWhitePixel(x, 0)) { queue.push(x, 0); visited[0 * width + x] = 1; }
      if (isWhitePixel(x, height - 1)) { queue.push(x, height - 1); visited[(height - 1) * width + x] = 1; }
    }
    for (let y = 0; y < height; y++) {
      if (isWhitePixel(0, y)) { queue.push(0, y); visited[y * width + 0] = 1; }
      if (isWhitePixel(width - 1, y)) { queue.push(width - 1, y); visited[y * width + (width - 1)] = 1; }
    }

    let head = 0;
    while (head < queue.length) {
      const cx = queue[head++];
      const cy = queue[head++];
      const cIdx = (cy * width + cx) * 4;

      data[cIdx + 3] = 0; // Set background transparent

      // Check 4 adjacent neighbors
      const neighbors = [
        [cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]
      ];

      for (const [nx, ny] of neighbors) {
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const pos = ny * width + nx;
          if (!visited[pos] && isWhitePixel(nx, ny)) {
            visited[pos] = 1;
            queue.push(nx, ny);
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // Calculate visible non-transparent bounds
  const imgData = ctx.getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = -1, maxY = -1;

  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      const alpha = imgData[(y * width + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const bounds = (maxX < 0 || maxY < 0)
    ? { x: 0, y: 0, w: width, h: height }
    : { x: minX, y: minY, w: Math.max(10, maxX - minX), h: Math.max(10, maxY - minY) };

  return { canvas, bounds };
}

// Find non-transparent bounds of an uploaded mask image
export function findVisibleImageBounds(img: HTMLImageElement): { x: number; y: number; w: number; h: number } {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = img.width || 500;
    canvas.height = img.height || 600;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { x: 0, y: 0, w: canvas.width, h: canvas.height };

    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

    let minX = canvas.width, minY = canvas.height, maxX = -1, maxY = -1;

    for (let y = 0; y < canvas.height; y += 3) {
      for (let x = 0; x < canvas.width; x += 3) {
        const alpha = data[(y * canvas.width + x) * 4 + 3];
        if (alpha > 15) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < 0) return { x: 0, y: 0, w: canvas.width, h: canvas.height };

    return {
      x: minX,
      y: minY,
      w: Math.max(10, maxX - minX),
      h: Math.max(10, maxY - minY),
    };
  } catch (err) {
    console.warn('Could not compute visible image bounds:', err);
    return { x: 0, y: 0, w: img.width || 500, h: img.height || 600 };
  }
}

// Expression classification using MediaPipe Blendshapes
export function classifyExpression(categories: Array<{ categoryName: string; score: number }>): ExpressionEstimate {
  const map: { [key: string]: number } = {};
  for (const cat of categories) {
    map[cat.categoryName] = cat.score;
  }

  const score = (name: string) => map[name] || 0;
  const avg = (...names: string[]) => names.reduce((sum, n) => sum + score(n), 0) / names.length;

  let label = 'Neutral';
  let conf = 0.42;

  const blink = avg('eyeBlinkLeft', 'eyeBlinkRight');
  const smile = avg('mouthSmileLeft', 'mouthSmileRight');
  const jawOpen = score('jawOpen');
  const eyeWide = avg('eyeWideLeft', 'eyeWideRight');
  const browDown = avg('browDownLeft', 'browDownRight');
  const noseSneer = avg('noseSneerLeft', 'noseSneerRight');
  const browInnerUp = score('browInnerUp');
  const mouthFrown = avg('mouthFrownLeft', 'mouthFrownRight');

  if (blink > 0.58) {
    label = 'Blinking / Eyes Closed';
    conf = blink;
  } else if (jawOpen > 0.52 && eyeWide > 0.25) {
    label = 'Surprised (Open Jaw)';
    conf = (jawOpen + eyeWide) / 2;
  } else if (jawOpen > 0.58) {
    label = 'Open Jaw / Screaming Estimate';
    conf = jawOpen;
  } else if (smile > 0.38) {
    label = 'Happy / Smiling';
    conf = smile;
  } else if (browDown > 0.36 && (score('mouthPressLeft') + score('mouthPressRight')) > 0.20) {
    label = 'Angry / Focused';
    conf = browDown;
  } else if (noseSneer > 0.28) {
    label = 'Disgusted / Wrinkled Nose';
    conf = (noseSneer + score('mouthPucker')) / 2;
  } else if (browInnerUp > 0.38 && mouthFrown > 0.18) {
    label = 'Sad / Pensive';
    conf = (browInnerUp + mouthFrown) / 2;
  } else if (browInnerUp > 0.30 && eyeWide > 0.25) {
    label = 'Fearful / Wide Eyes';
    conf = (browInnerUp + eyeWide) / 2;
  } else if (browInnerUp > 0.26 || score('mouthShrugUpper') > 0.2) {
    label = 'Confused / Puzzled';
    conf = Math.max(browInnerUp, score('mouthShrugUpper'));
  }

  return {
    primary: label,
    confidence: Math.round(Math.min(0.99, Math.max(0.2, conf)) * 100),
    blendshapes: map,
  };
}
