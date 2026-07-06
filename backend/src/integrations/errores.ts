export class ExternalApiRateLimitError extends Error {
  constructor(proveedor: string) {
    super(`Límite de tasa alcanzado en ${proveedor}`);
    this.name = 'ExternalApiRateLimitError';
  }
}

export class ExternalApiAuthError extends Error {
  constructor(proveedor: string) {
    super(`Fallo de autenticación en ${proveedor}`);
    this.name = 'ExternalApiAuthError';
  }
}

export class ExternalApiUnavailableError extends Error {
  constructor(proveedor: string, causa?: unknown) {
    super(`${proveedor} no disponible: ${causa instanceof Error ? causa.message : String(causa ?? '')}`);
    this.name = 'ExternalApiUnavailableError';
  }
}
