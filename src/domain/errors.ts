export type DomainErrorCode =
  | "UNAUTHORIZED"
  | "VALIDATION"
  | "NOT_FOUND"
  | "INVALID_SHIFT"
  | "STORE_CLOSED"
  | "DATE_OUT_OF_RANGE"
  | "SLOT_UNAVAILABLE"
  | "TOO_SOON"
  | "PARTY_SIZE_INVALID"
  | "NO_CAPACITY"
  | "RODIZIO_UNAVAILABLE"
  | "PRODUCT_UNAVAILABLE"
  | "INVALID_QUANTITY"
  | "WEIGHT_WITHOUT_PORTION"
  | "BELOW_MINIMUM"
  | "AREA_UNAVAILABLE"
  | "PICKUP_TIME_INVALID"
  | "SERVICE_DISABLED"
  | "INVALID_TRANSITION"
  | "RATE_LIMITED";

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
