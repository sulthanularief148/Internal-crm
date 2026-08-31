export class ProviderException extends Error {
  public isTransient: boolean;

  constructor(message: string, isTransient: boolean = false) {
    super(message);
    this.name = 'ProviderException';
    this.isTransient = isTransient;
  }
}

export class AuthenticationException extends ProviderException {
  constructor(message: string = 'Authentication failed.') {
    super(message, false);
    this.name = 'AuthenticationException';
  }
}

export class QuotaExceededException extends ProviderException {
  constructor(message: string = 'Quota exceeded.') {
    super(message, false);
    this.name = 'QuotaExceededException';
  }
}

export class RateLimitException extends ProviderException {
  constructor(message: string = 'Rate limit exceeded.') {
    super(message, true);
    this.name = 'RateLimitException';
  }
}

export class InvalidConfigurationException extends ProviderException {
  constructor(message: string = 'Invalid provider configuration.') {
    super(message, false);
    this.name = 'InvalidConfigurationException';
  }
}

export class ProviderUnavailableException extends ProviderException {
  constructor(message: string = 'Provider is currently unavailable.') {
    super(message, true);
    this.name = 'ProviderUnavailableException';
  }
}

export class TimeoutException extends ProviderException {
  constructor(message: string = 'Provider request timed out.') {
    super(message, true);
    this.name = 'TimeoutException';
  }
}
