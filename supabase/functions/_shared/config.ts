/**
 * Matching constants, shared by the submit-idea Edge Function and the Next.js app.
 *
 * gte-small cosine similarities bunch high, so a twin needs TWIN_THRESHOLD and the UI
 * rescales match % from DISPLAY_FLOOR:
 *   match % = (similarity - DISPLAY_FLOOR) / (1 - DISPLAY_FLOOR), clamped to 0–100.
 *
 * Calibrated with scripts/calibrate.mjs (8 lines, 3 obvious pairs + 2 unrelated):
 *   obvious pairs 0.84–0.95, unrelated nearest neighbours 0.77–0.80.
 * 0.82 sits in that gap; a 0.65 floor shows twins as ~50–90% instead of 40–80%.
 */
export const TWIN_THRESHOLD = 0.82;
export const DISPLAY_FLOOR = 0.65;

/** How many nearest ideas to check when re-assigning twins. */
export const NEIGHBOUR_COUNT = 5;

/** Originality is only shown once the room has at least this many ideas. */
export const MIN_IDEAS_FOR_ORIGINALITY = 5;
