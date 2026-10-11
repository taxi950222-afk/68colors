export class ProviderNotImplementedError extends Error {
  readonly provider: string;

  constructor(provider: string) {
    super(
      `${provider} order verification is not implemented. Official APIs must be confirmed before this provider can run.`,
    );
    this.name = "ProviderNotImplementedError";
    this.provider = provider;
  }
}

export class UnknownProviderError extends Error {
  readonly provider: string;

  constructor(provider: string) {
    super(`Unknown order provider: ${provider}`);
    this.name = "UnknownProviderError";
    this.provider = provider;
  }
}

export class DuplicateOrderError extends Error {
  constructor() {
    super("Order has already been fulfilled.");
    this.name = "DuplicateOrderError";
  }
}
