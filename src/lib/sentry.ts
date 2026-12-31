import type * as SentryReact from '@sentry/react';
import { APP_VERSION } from '@/data/manual';
import { limparEventoSentry, sentryDsnValido } from './sentry-privacy.mjs';

// DSN público do projeto salro-manual (organização salro-x0, EU).
// Ele só envia erros; não lê dados nem entra na conta. Nunca auth token.
const DSN_PADRAO =
  'https://c5919a48c71a8c7dc214d940a1fd4735@o4512697226297344.ingest.de.sentry.io/4512697228066896';
const dsn = sentryDsnValido(import.meta.env.VITE_SENTRY_DSN || DSN_PADRAO);
let sentryPromise: Promise<typeof SentryReact> | null = null;

/**
 * Monitoramento de erros do Manual ligado no projeto salro-manual (EU).
 * O SDK só é baixado quando há DSN válido. Só sai o erro técnico limpo: sem
 * usuário, IP inferido, cookies, cabeçalhos, corpo de requisição,
 * parâmetros de URL, breadcrumbs, replay ou tracing.
 */
export const sentryAtivo = Boolean(dsn);

function carregarSentry(): Promise<typeof SentryReact> | null {
  if (!dsn) return null;
  sentryPromise ??= import('@sentry/react').then((Sentry) => {
    Sentry.init({
      dsn,
      environment: import.meta.env.PROD ? 'production' : 'development',
      release: `salro-manual@${APP_VERSION}`,
      sampleRate: 1,
      tracesSampleRate: 0,
      maxBreadcrumbs: 0,
      attachStacktrace: false,
      normalizeDepth: 0,
      initialScope: {
        tags: { app: 'salro-manual', versao: APP_VERSION },
      },
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
        graphQL: { document: false, variables: false },
        genAI: { inputs: false, outputs: false },
        mcp: { inputs: false, outputs: false },
        databaseQueryData: false,
        queues: false,
        hostName: false,
        stackFrameVariables: false,
        frameContextLines: 0,
      },
      integrations: (defaults) =>
        defaults.filter(
          (integration) =>
            ![
              'Breadcrumbs',
              'BrowserTracing',
              'Replay',
              'Feedback',
              'HttpClient',
              'BrowserSession',
            ].includes(integration.name),
        ),
      beforeBreadcrumb: () => null,
      beforeSend: (event) => limparEventoSentry(event),
    });
    return Sentry;
  });
  return sentryPromise;
}

// Liga os capturadores globais cedo, mas só baixa o SDK se houver DSN.
void carregarSentry();

export function reportarErroSentry(error: unknown): void {
  const carregando = carregarSentry();
  if (!carregando) return;
  void carregando
    .then((Sentry) => {
      Sentry.captureException(error);
    })
    .catch(() => {
      // Falha do monitoramento nunca pode travar o Manual nem expor dado.
    });
}
