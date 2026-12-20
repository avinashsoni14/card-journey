// Domain and application errors. HTTP and WhatsApp adapters map these to responses.
export class ValidationError extends Error {
  readonly code = "validation_error";
}

export class IncompleteQueryError extends Error {
  readonly code = "incomplete_query";
  constructor(readonly missing: ("amount" | "merchant")[]) {
    super(`Missing: ${missing.join(", ")}`);
  }
}
