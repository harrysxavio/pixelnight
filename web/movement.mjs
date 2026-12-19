// Ease directional input so the avatar accelerates and brakes instead of snapping.
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function createMovementSmoother(rampPerSecond = 6) {
  let current = 0;

  return {
    // Move the normalized input toward its target at a fixed rate per second.
    step(target, dt) {
      const desired = Number.isFinite(target) ? clamp(target, -1, 1) : 0;
      const elapsed = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
      const starting = current;
      const change = desired - current;
      const rate = Math.max(0, rampPerSecond);
      const timeToTarget = rate > 0 ? Math.abs(change) / rate : Infinity;

      if (elapsed === 0 || change === 0 || rate === 0) return current;
      if (elapsed >= timeToTarget) {
        // Integrate the ramp and any remaining constant-speed portion exactly.
        const rampDistance = (starting + desired) * 0.5 * timeToTarget;
        const cruiseDistance = desired * (elapsed - timeToTarget);
        current = desired;
        return (rampDistance + cruiseDistance) / elapsed;
      }

      current += Math.sign(change) * rate * elapsed;
      // The average input yields frame-rate-independent displacement during the ramp.
      return (starting + current) * 0.5;
    },

    // Clear residual input after a hard focus loss or an explicit reset.
    reset() {
      current = 0;
    },

    get value() {
      return current;
    },
  };
}
