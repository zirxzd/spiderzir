import { CalibrationSettings } from '../types';
import { Point3D, calculateFaceMetrics, LANDMARK_INDEX } from './landmarkUtils';

// Outer face contour ring landmark indices in MediaPipe Face Mesh
const FACE_OUTER_RING = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378,
  400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21,
  54, 103, 67, 109
];

// Left & Right eye contour rings in MediaPipe Face Mesh
const LEFT_EYE_CONTOUR = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
const RIGHT_EYE_CONTOUR = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];

// Triangulation mesh indices for 3D face warping
const FACE_MESH_TRIANGLES = [
  // Forehead & Upper Face
  [10, 338, 297], [10, 297, 9], [10, 9, 67], [10, 67, 109], [10, 109, 103], [10, 103, 54], [10, 54, 21],
  [21, 54, 162], [162, 54, 127], [127, 234, 93], [93, 132, 58], [58, 172, 136],
  [338, 10, 332], [332, 284, 251], [251, 389, 356], [356, 454, 323], [323, 361, 288],
  
  // Brows & Nose Bridge
  [9, 107, 66], [9, 66, 105], [9, 105, 63], [9, 63, 70], [9, 70, 168],
  [9, 168, 300], [9, 300, 293], [9, 293, 334], [9, 334, 296], [9, 296, 336],
  [168, 6, 197], [197, 195, 5], [5, 4, 1], [1, 19, 94], [94, 2],
  
  // Left Cheek & Temple
  [234, 127, 162], [162, 21, 54], [54, 103, 67], [67, 109, 10],
  [234, 93, 132], [132, 58, 172], [172, 136, 150], [150, 149, 176], [176, 148, 152],
  [127, 93, 234], [162, 127, 21], [54, 21, 103], [67, 103, 109],
  
  // Right Cheek & Temple
  [454, 323, 361], [361, 288, 397], [397, 365, 379], [379, 378, 400], [400, 377, 152],
  [454, 356, 389], [389, 251, 284], [284, 332, 338], [338, 10, 297],
  
  // Nose to Mouth & Cheeks Inner
  [1, 4, 5], [5, 195, 197], [197, 6, 168],
  [1, 98, 2], [2, 327, 1], [1, 13, 14], [14, 17, 152],
  [78, 191, 80], [80, 81, 82], [82, 13, 312], [312, 311, 310], [310, 415, 308],
  [78, 95, 88], [88, 178, 87], [87, 14, 317], [317, 402, 318], [318, 324, 308],
  
  // Jaw & Chin Bottom
  [152, 148, 176], [176, 149, 150], [150, 136, 172], [172, 58, 132], [132, 93, 234],
  [152, 377, 400], [400, 378, 379], [379, 365, 397], [397, 288, 361], [361, 323, 454]
];

export function renderFaceMask(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  maskImage: HTMLImageElement | HTMLCanvasElement | null,
  imageBounds: { x: number; y: number; w: number; h: number } | null,
  calibration: CalibrationSettings
): void {
  if (!landmarks || landmarks.length === 0) return;

  const metrics = calculateFaceMetrics(landmarks, stageWidth, stageHeight);

  // 1. Debug Shell Guide
  if (calibration.showDebugShell) {
    drawDebugFaceShell(ctx, landmarks, stageWidth, stageHeight, calibration.coverage / 100);
  }

  // If no mask loaded, exit
  if (!maskImage) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0.1, Math.min(1.0, calibration.opacity / 100));

  if (calibration.blendMode && calibration.blendMode !== 'source-over') {
    ctx.globalCompositeOperation = calibration.blendMode;
  }

  const baseCoverage = calibration.coverage / 100;
  const widthMultiplier = (calibration.maskWidth / 100) * baseCoverage;
  const heightMultiplier = (calibration.maskHeight / 100) * baseCoverage;

  const bounds = imageBounds || { x: 0, y: 0, w: maskImage.width, h: maskImage.height };

  // Select Render Engine Mode
  if (calibration.renderEngine === '3d-mesh') {
    // Mode A: 3D Face Mesh Triangular Warping
    render3DMeshWarp(
      ctx,
      landmarks,
      stageWidth,
      stageHeight,
      maskImage,
      bounds,
      metrics,
      calibration,
      widthMultiplier,
      heightMultiplier
    );
  } else if (calibration.renderEngine === 'contour-wrap') {
    // Mode B: Face Oval Contour Clipped Wrap
    renderContourWrap(
      ctx,
      landmarks,
      stageWidth,
      stageHeight,
      maskImage,
      bounds,
      metrics,
      calibration,
      widthMultiplier,
      heightMultiplier
    );
  } else {
    // Mode C: Flat Aligned Transform Overlay
    renderFlatTransform(
      ctx,
      landmarks,
      stageWidth,
      stageHeight,
      maskImage,
      bounds,
      metrics,
      calibration,
      widthMultiplier,
      heightMultiplier
    );
  }

  // Eye Hole Cutouts (Punches out live eyes through the mask)
  if (calibration.cutOutEyes) {
    punchEyeHoles(ctx, landmarks, stageWidth, stageHeight);
  }

  ctx.restore();
}

// 3D Triangular Face Mesh Warping Algorithm
function render3DMeshWarp(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  maskImage: HTMLImageElement | HTMLCanvasElement,
  bounds: { x: number; y: number; w: number; h: number },
  metrics: ReturnType<typeof calculateFaceMetrics>,
  calibration: CalibrationSettings,
  widthMultiplier: number,
  heightMultiplier: number
): void {
  // Compute landmark 2D target positions on stage
  const pts = landmarks.map(l => ({
    x: l.x * stageWidth + calibration.offsetX,
    y: l.y * stageHeight + calibration.offsetY,
  }));

  // Find face landmark bounding box to calculate normalized texture coordinates (u, v)
  let minFx = Infinity, minFy = Infinity, maxFx = -Infinity, maxFy = -Infinity;
  for (const idx of FACE_OUTER_RING) {
    const p = pts[idx];
    if (p.x < minFx) minFx = p.x;
    if (p.x > maxFx) maxFx = p.x;
    if (p.y < minFy) minFy = p.y;
    if (p.y > maxFy) maxFy = p.y;
  }

  const faceW = Math.max(1, maxFx - minFx);
  const faceH = Math.max(1, maxFy - minFy);
  const faceCx = (minFx + maxFx) / 2;
  const faceCy = (minFy + maxFy) / 2;

  // Function to map a 3D landmark index to source mask texture (u, v) in pixels
  const getTextureUV = (idx: number) => {
    const p = pts[idx];
    // Normalized landmark relative position inside face bounding box (-0.5 to 0.5)
    const normX = (p.x - faceCx) / (faceW / widthMultiplier);
    const normY = (p.y - faceCy) / (faceH / heightMultiplier);

    // Map to source texture image coordinates
    const u = bounds.x + (normX + 0.5) * bounds.w;
    const v = bounds.y + (normY + 0.5) * bounds.h;
    return { u, v };
  };

  // Render each triangle with affine texture transformation
  for (const triangle of FACE_MESH_TRIANGLES) {
    const [i0, i1, i2] = triangle;
    if (!pts[i0] || !pts[i1] || !pts[i2]) continue;

    const p0 = pts[i0];
    const p1 = pts[i1];
    const p2 = pts[i2];

    const uv0 = getTextureUV(i0);
    const uv1 = getTextureUV(i1);
    const uv2 = getTextureUV(i2);

    drawAffineTriangle(
      ctx,
      maskImage,
      uv0.u, uv0.v,
      uv1.u, uv1.v,
      uv2.u, uv2.v,
      p0.x, p0.y,
      p1.x, p1.y,
      p2.x, p2.y
    );
  }
}

// Draw a single texture-mapped triangle using Canvas 2D affine transform matrix
function drawAffineTriangle(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | HTMLCanvasElement,
  u0: number, v0: number,
  u1: number, v1: number,
  u2: number, v2: number,
  x0: number, y0: number,
  x1: number, y1: number,
  x2: number, y2: number
): void {
  const delta = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
  if (Math.abs(delta) < 0.0001) return; // Degenerate triangle safeguard

  const a = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / delta;
  const b = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / delta;
  const c = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / delta;
  const d = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / delta;
  const e = (x0 * (u1 * v2 - u2 * v1) + x1 * (u2 * v0 - u0 * v2) + x2 * (u0 * v1 - u1 * v0)) / delta;
  const f = (y0 * (u1 * v2 - u2 * v1) + y1 * (u2 * v0 - u0 * v2) + y2 * (u0 * v1 - u1 * v0)) / delta;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.closePath();
  ctx.clip();

  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(image, 0, 0);
  ctx.restore();
}

// Contour Wrap Render Mode
function renderContourWrap(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  maskImage: HTMLImageElement | HTMLCanvasElement,
  bounds: { x: number; y: number; w: number; h: number },
  metrics: ReturnType<typeof calculateFaceMetrics>,
  calibration: CalibrationSettings,
  widthMultiplier: number,
  heightMultiplier: number
): void {
  ctx.save();

  // Clip to face contour oval
  clipFaceContour(ctx, landmarks, stageWidth, stageHeight, calibration.coverage / 100);

  renderFlatTransform(
    ctx,
    landmarks,
    stageWidth,
    stageHeight,
    maskImage,
    bounds,
    metrics,
    calibration,
    widthMultiplier,
    heightMultiplier
  );

  ctx.restore();
}

// Flat Aligned Transform Overlay Mode
function renderFlatTransform(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  maskImage: HTMLImageElement | HTMLCanvasElement,
  bounds: { x: number; y: number; w: number; h: number },
  metrics: ReturnType<typeof calculateFaceMetrics>,
  calibration: CalibrationSettings,
  widthMultiplier: number,
  heightMultiplier: number
): void {
  // Automatic Head Sizing Software Algorithm
  let baseScaleW = 1.42;
  let baseScaleH = 1.46;

  if (calibration.headSizePreset === 'slim') {
    baseScaleW = 1.30;
    baseScaleH = 1.36;
  } else if (calibration.headSizePreset === 'broad') {
    baseScaleW = 1.58;
    baseScaleH = 1.55;
  } else if (calibration.headSizePreset === 'standard') {
    baseScaleW = 1.42;
    baseScaleH = 1.46;
  } else if (calibration.autoHeadFit || calibration.headSizePreset === 'auto' || calibration.headSizePreset === undefined) {
    // Evaluates real-time head ratio & landmark distance to fit small/slim heads snugly
    const faceRatio = metrics.width / (metrics.height || 1);
    const computedScale = Math.max(1.26, Math.min(1.52, 1.36 + (faceRatio - 0.70) * 0.35));
    baseScaleW = computedScale;
    baseScaleH = computedScale * 1.05;
  }

  const targetW = metrics.width * baseScaleW * widthMultiplier;
  const targetH = metrics.height * baseScaleH * heightMultiplier;

  const centerX = metrics.center.x + calibration.offsetX;
  const centerY = metrics.center.y + calibration.offsetY;

  const manualRotRad = (calibration.rotation * Math.PI) / 180;
  const totalAngleRad = metrics.rotationAngleRad + manualRotRad;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(totalAngleRad);

  ctx.drawImage(
    maskImage,
    bounds.x,
    bounds.y,
    bounds.w,
    bounds.h,
    -targetW / 2,
    -targetH / 2,
    targetW,
    targetH
  );

  ctx.restore();
}

// Punch out eye holes so user's real eyes show through
function punchEyeHoles(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';

  const drawEyeRing = (indices: number[]) => {
    ctx.beginPath();
    indices.forEach((idx, i) => {
      const p = landmarks[idx];
      const x = p.x * stageWidth;
      const y = p.y * stageHeight;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = '#000000';
    ctx.fill();
  };

  drawEyeRing(LEFT_EYE_CONTOUR);
  drawEyeRing(RIGHT_EYE_CONTOUR);

  ctx.restore();
}

// Draw translucent debug face wireframe/shell guide
function drawDebugFaceShell(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  scale: number
): void {
  ctx.save();

  const points = FACE_OUTER_RING.map(idx => ({
    x: landmarks[idx].x * stageWidth,
    y: landmarks[idx].y * stageHeight,
  }));

  if (points.length === 0) return;

  const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;

  const scaledPoints = points.map(p => ({
    x: cx + (p.x - cx) * scale,
    y: cy + (p.y - cy) * scale,
  }));

  // Draw Wireframe Contour
  ctx.beginPath();
  scaledPoints.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();

  ctx.fillStyle = 'rgba(236, 74, 97, 0.08)';
  ctx.fill();

  ctx.strokeStyle = '#ec4a61';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.stroke();

  // Key Feature Dots
  ctx.fillStyle = '#62d7ae';
  const nose = landmarks[LANDMARK_INDEX.NOSE_BRIDGE];
  ctx.beginPath();
  ctx.arc(nose.x * stageWidth, nose.y * stageHeight, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Clip canvas to face outer contour with extended forehead dome
function clipFaceContour(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  scale: number
): void {
  const points = FACE_OUTER_RING.map(idx => ({
    idx,
    x: landmarks[idx].x * stageWidth,
    y: landmarks[idx].y * stageHeight,
  }));

  if (points.length === 0) return;

  const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;

  ctx.beginPath();
  points.forEach((p, i) => {
    // Extend forehead landmarks upwards so forehead mask is not chopped off
    const isForehead = p.y < cy;
    const yFactor = isForehead ? scale * 1.5 : scale;
    const sx = cx + (p.x - cx) * scale;
    const sy = cy + (p.y - cy) * yFactor;

    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  ctx.clip();
}

export function renderFaceTag(
  ctx: CanvasRenderingContext2D,
  landmarks: Point3D[],
  stageWidth: number,
  stageHeight: number,
  label: string
): void {
  if (!landmarks || landmarks.length === 0) return;
  const topPt = landmarks[10] || landmarks[0];
  const x = topPt.x * stageWidth;
  const y = topPt.y * stageHeight - 24;

  ctx.save();
  ctx.font = 'bold 11px sans-serif';
  const textWidth = ctx.measureText(label).width;
  const px = 8;
  const bw = textWidth + px * 2;
  const bh = 20;

  ctx.fillStyle = 'rgba(11, 13, 19, 0.88)';
  ctx.strokeStyle = '#ec4a61';
  ctx.lineWidth = 1.2;
  
  // Draw rounded tag box
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 6);
  } else {
    ctx.rect(x - bw / 2, y - bh / 2, bw, bh);
  }
  ctx.fill();
  ctx.stroke();

  // Draw label text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y);
  ctx.restore();
}
