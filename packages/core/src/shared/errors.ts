export type ToggleOptionsErrorCode =
  | "INVALID_TYPE"
  | "INVALID_ORIENTATION"
  | "INVALID_VALUE"
  | "INVALID_DEFAULT_VALUE"
  | "INVALID_CHECKED";

/** Typed configuration error thrown on invalid structural options. */
export class ToggleOptionsError extends Error {
  readonly code: ToggleOptionsErrorCode;

  constructor(code: ToggleOptionsErrorCode, message: string) {
    super(message);
    this.name = "ToggleOptionsError";
    this.code = code;
  }
}
