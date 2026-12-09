/** X31: size-regression budget. */
export const ABSOLUTE_TOLERANCE = 1024;
export const RELATIVE_TOLERANCE = 0.1;

export const sizeBudget = (reference) =>
  reference +
  Math.min(ABSOLUTE_TOLERANCE, Math.round(reference * RELATIVE_TOLERANCE));
