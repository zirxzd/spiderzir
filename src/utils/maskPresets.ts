import { MaskPreset } from '../types';

export const MASK_PRESETS: MaskPreset[] = [
  {
    id: 'default-mask',
    name: 'Spider-Man Mask',
    category: 'spider',
    description: 'Classic Spider-Man mask loaded from local PNG file.',
    imageUrl: 'mask.png',
    defaultCalibration: {
      coverage: 108,
      maskWidth: 100,
      maskHeight: 105,
      offsetY: -5,
      opacity: 96,
      smoothing: 60,
      renderEngine: 'flat-overlay',
      autoHeadFit: true,
      headSizePreset: 'auto',
    },
  },
];
