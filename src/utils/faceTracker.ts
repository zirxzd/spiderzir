import { Point3D, smoothLandmarks } from './landmarkUtils';

export interface TrackedFaceSlot {
  slotIndex: number; // 0 = Face 1, 1 = Face 2, 2 = Face 3, 3 = Face 4
  lastCenter: { x: number; y: number };
  smoothedLandmarks: Point3D[] | null;
  lastSeenTimestamp: number;
}

export interface MatchedFaceResult {
  slotIndex: number; // Persistent face slot index (0, 1, 2, 3)
  rawLandmarks: Point3D[];
  smoothedLandmarks: Point3D[];
}

export class FaceTracker {
  private slots: Map<number, TrackedFaceSlot> = new Map();
  private maxSlots: number;
  private maxDistanceThreshold: number; // Distance threshold in normalized [0,1] screen coords
  private gracePeriodMs: number; // Grace period before releasing slot for a missing person

  constructor(
    maxSlots: number = 4,
    maxDistanceThreshold: number = 0.38,
    gracePeriodMs: number = 1200
  ) {
    this.maxSlots = maxSlots;
    this.maxDistanceThreshold = maxDistanceThreshold;
    this.gracePeriodMs = gracePeriodMs;
  }

  public trackFaces(
    rawFaces: Point3D[][],
    timestampMs: number,
    smoothFactorPercent: number
  ): MatchedFaceResult[] {
    if (!rawFaces || rawFaces.length === 0) {
      // Clean up slots that exceeded grace period
      for (const [slotIdx, slot] of Array.from(this.slots.entries())) {
        if (timestampMs - slot.lastSeenTimestamp > this.gracePeriodMs) {
          this.slots.delete(slotIdx);
        }
      }
      return [];
    }

    // 1. Compute normalized center for each raw face
    const rawFaceCenters = rawFaces.map(face => {
      const p1 = face[1] || face[0];
      const p10 = face[10] || face[0];
      const p152 = face[152] || face[0];
      return {
        x: (p1.x + p10.x + p152.x) / 3,
        y: (p1.y + p10.y + p152.y) / 3,
      };
    });

    // 2. Clean up old stale slots before matching
    for (const [slotIdx, slot] of Array.from(this.slots.entries())) {
      if (timestampMs - slot.lastSeenTimestamp > this.gracePeriodMs) {
        this.slots.delete(slotIdx);
      }
    }

    // 3. Match raw faces to existing active slots using minimal Euclidean distance
    const matchedRawIndices = new Set<number>();
    const matchedSlotIndices = new Set<number>();
    const candidates: { rawIndex: number; slotIndex: number; distance: number }[] = [];

    for (let r = 0; r < rawFaces.length; r++) {
      const centerR = rawFaceCenters[r];
      for (const [slotIdx, slot] of this.slots.entries()) {
        const dist = Math.hypot(centerR.x - slot.lastCenter.x, centerR.y - slot.lastCenter.y);
        if (dist <= this.maxDistanceThreshold) {
          candidates.push({ rawIndex: r, slotIndex: slotIdx, distance: dist });
        }
      }
    }

    // Sort potential matches by distance (greedy best match first)
    candidates.sort((a, b) => a.distance - b.distance);

    const rawToSlot = new Map<number, number>();
    for (const cand of candidates) {
      if (!matchedRawIndices.has(cand.rawIndex) && !matchedSlotIndices.has(cand.slotIndex)) {
        matchedRawIndices.add(cand.rawIndex);
        matchedSlotIndices.add(cand.slotIndex);
        rawToSlot.set(cand.rawIndex, cand.slotIndex);
      }
    }

    // 4. Assign unmatched raw faces to free slots (ordered left-to-right by x position)
    const unassignedRawIndices: number[] = [];
    for (let r = 0; r < rawFaces.length; r++) {
      if (!matchedRawIndices.has(r)) {
        unassignedRawIndices.push(r);
      }
    }

    // Sort unassigned raw faces left-to-right for consistent initial assignment
    unassignedRawIndices.sort((a, b) => rawFaceCenters[a].x - rawFaceCenters[b].x);

    for (const rawIdx of unassignedRawIndices) {
      let freeSlotIdx = -1;
      for (let s = 0; s < this.maxSlots; s++) {
        if (!this.slots.has(s) && !matchedSlotIndices.has(s)) {
          freeSlotIdx = s;
          break;
        }
      }

      if (freeSlotIdx === -1) {
        // If all slots are full or taken, assign to any available slot
        for (let s = 0; s < this.maxSlots; s++) {
          if (!matchedSlotIndices.has(s)) {
            freeSlotIdx = s;
            break;
          }
        }
      }

      if (freeSlotIdx !== -1) {
        matchedSlotIndices.add(freeSlotIdx);
        rawToSlot.set(rawIdx, freeSlotIdx);
      }
    }

    // 5. Update tracked face slots and compute smoothed landmarks
    const results: MatchedFaceResult[] = [];

    for (let r = 0; r < rawFaces.length; r++) {
      const slotIdx = rawToSlot.get(r);
      if (slotIdx === undefined) continue;

      const rawLandmarks = rawFaces[r];
      const newCenter = rawFaceCenters[r];
      const existingSlot = this.slots.get(slotIdx);

      const smoothed = smoothLandmarks(
        existingSlot?.smoothedLandmarks || null,
        rawLandmarks,
        smoothFactorPercent
      );

      this.slots.set(slotIdx, {
        slotIndex: slotIdx,
        lastCenter: newCenter,
        smoothedLandmarks: smoothed,
        lastSeenTimestamp: timestampMs,
      });

      results.push({
        slotIndex: slotIdx,
        rawLandmarks,
        smoothedLandmarks: smoothed,
      });
    }

    // Sort final results by slotIndex ascending (Face 1, Face 2, Face 3, Face 4)
    results.sort((a, b) => a.slotIndex - b.slotIndex);
    return results;
  }

  public reset(): void {
    this.slots.clear();
  }
}
