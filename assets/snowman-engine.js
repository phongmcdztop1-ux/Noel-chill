/* Noël — snowman engine facade: prefers WebGL, falls back to Canvas2D. */
import { createWebGLSnowman } from './snowman-webgl.js';
import {
  createSnowmanFallback,
  DEFAULT_SNOWMAN,
  normalizeSnowmanConfig,
} from './snowman-fallback.js';

export { DEFAULT_SNOWMAN, normalizeSnowmanConfig };

export function createSnowmanEngine(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new Error('Không tìm thấy khung vẽ người tuyết.');
  }
  let failure = null;
  try {
    const engine = createWebGLSnowman(canvas, options);
    if (engine && typeof engine.setConfig === 'function') return engine;
  } catch (error) {
    failure = error;
  }
  try {
    const fallback = createSnowmanFallback(canvas, options);
    if (failure) fallback.fallbackReason = String(failure.message || failure);
    return fallback;
  } catch (error) {
    throw new Error(`Không dựng được khung vẽ người tuyết: ${error.message || error}`);
  }
}
