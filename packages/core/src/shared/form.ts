/** Inline style for the visually hidden (but validatable) form control. */
export const visuallyHiddenStyle = Object.freeze({
  position: "absolute",
  width: "1px",
  height: "1px",
  margin: "-1px",
  padding: "0",
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: "0",
  pointerEvents: "none",
} as const);
