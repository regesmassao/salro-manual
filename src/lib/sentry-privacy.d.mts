import type { ErrorEvent } from '@sentry/react';

export declare function sentryDsnValido(valor: unknown): string;
export declare function limparTextoSentry(valor: unknown): string;
export declare function limparEventoSentry(event: ErrorEvent): ErrorEvent | null;
