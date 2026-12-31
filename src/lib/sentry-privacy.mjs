const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL_LIKE = /https?:\/\/[^\s"'<>]+/gi;
const JWT = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g;
const SECRET_PAIR = /\b(password|passwd|senha|token|secret|authorization|cookie|credential|api[_-]?key|access[_-]?key)\b\s*[:=]\s*[^\s,;]+/gi;
const BEARER = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
const MONEY = /(?:R\$|¥|JPY|BRL|\$)\s*-?\d[\d.,]*/gi;
const LONG_NUMBER = /\b\d[\d\s().-]{5,}\d\b/g;

export function sentryDsnValido(valor) {
  try {
    const url = new URL(String(valor || '').trim());
    const hostOk =
      url.hostname.endsWith('.ingest.sentry.io') ||
      url.hostname.endsWith('.ingest.us.sentry.io') ||
      url.hostname.endsWith('.ingest.eu.sentry.io') ||
      url.hostname.endsWith('.ingest.de.sentry.io');
    return url.protocol === 'https:' && hostOk && /^\/\d+$/.test(url.pathname)
      ? url.href
      : '';
  } catch {
    return '';
  }
}

export function limparTextoSentry(valor) {
  return String(valor || '')
    .replace(URL_LIKE, '[url removida]')
    .replace(EMAIL, '[e-mail removido]')
    .replace(JWT, '[token removido]')
    .replace(BEARER, 'Bearer [removido]')
    .replace(SECRET_PAIR, '$1=[removido]')
    .replace(MONEY, '[valor removido]')
    .replace(LONG_NUMBER, '[número removido]')
    .slice(0, 500);
}

function limparFrames(frames) {
  if (!Array.isArray(frames)) return;
  for (const frame of frames) {
    if (!frame || typeof frame !== 'object') continue;
    delete frame.vars;
    delete frame.pre_context;
    delete frame.context_line;
    delete frame.post_context;
    if (frame.filename) frame.filename = limparTextoSentry(frame.filename);
    if (frame.abs_path) frame.abs_path = limparTextoSentry(frame.abs_path);
    if (frame.function) frame.function = limparTextoSentry(frame.function);
  }
}

export function limparEventoSentry(event) {
  if (!event || typeof event !== 'object') return null;

  // Identidade, navegação e contexto livre nunca são necessários para
  // corrigir um erro do Manual — e podem carregar dado pessoal ou valor.
  delete event.user;
  delete event.request;
  delete event.breadcrumbs;
  delete event.extra;
  delete event.contexts;
  delete event.transaction;
  delete event.server_name;
  delete event.modules;
  delete event.sdkProcessingMetadata;

  if (event.message) {
    if (typeof event.message === 'string') {
      event.message = limparTextoSentry(event.message);
    } else {
      if (event.message.message) event.message.message = limparTextoSentry(event.message.message);
      delete event.message.params;
    }
  }
  if (event.logentry) {
    if (event.logentry.message) event.logentry.message = limparTextoSentry(event.logentry.message);
    delete event.logentry.params;
  }
  if (event.culprit) event.culprit = limparTextoSentry(event.culprit);

  for (const item of event.exception?.values || []) {
    if (item?.value) item.value = limparTextoSentry(item.value);
    limparFrames(item?.stacktrace?.frames);
  }
  limparFrames(event.stacktrace?.frames);

  const tags = {};
  if (event.tags?.app === 'salro-manual') tags.app = 'salro-manual';
  if (/^\d+\.\d+\.\d+$/.test(String(event.tags?.versao || ''))) {
    tags.versao = String(event.tags.versao);
  }
  event.tags = tags;
  return event;
}
