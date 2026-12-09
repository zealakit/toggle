/**
 * Document-order comparator for DOM elements.
 * Elements in disconnected or unrelated subtrees preserve relative order (`0`).
 */
export function compareDomOrder(a: Node, b: Node): number {
  if (a === b) {
    return 0;
  }
  const position = a.compareDocumentPosition(b);
  if (position & 4 /* DOCUMENT_POSITION_FOLLOWING */) {
    return -1;
  }
  if (position & 2 /* DOCUMENT_POSITION_PRECEDING */) {
    return 1;
  }
  return 0;
}

export function sortElementsByDomOrder<T extends HTMLElement>(
  elements: readonly T[],
): T[] {
  return [...elements].sort(compareDomOrder);
}
