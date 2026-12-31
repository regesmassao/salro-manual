/* Entrar com Google (opção extra; o link no e-mail segue principal).
   Regras puras, testáveis sem navegador:
   - o botão só existe se o servidor disser enabled + clientId válido
     (nunca CTA morto, nunca client ID inventado no cliente);
   - a sessão que volta do servidor é a mesma conta Salro de sempre
     (token + e-mail, guardada em sm-conta por quem chama);
   - erro sempre em pt-BR claro, sem ecoar credential/token/senha. */

const CLIENT_ID_GOOGLE = /^[A-Za-z0-9._-]+\.apps\.googleusercontent\.com$/;

export function clientIdGoogleValido(dados) {
  if (!dados || typeof dados !== 'object') return '';
  if (dados.enabled !== true) return '';
  const clientId = typeof dados.clientId === 'string' ? dados.clientId.trim() : '';
  return CLIENT_ID_GOOGLE.test(clientId) ? clientId : '';
}

export function liberadosDaResposta(dados) {
  if (!dados || typeof dados !== 'object') return [];
  const bruto = Array.isArray(dados.liberados)
    ? dados.liberados
    : Array.isArray(dados.produtos)
      ? dados.produtos
      : [];
  const vistos = new Set();
  for (const item of bruto) {
    const nome =
      typeof item === 'string'
        ? item
        : item && typeof item === 'object'
          ? String(item.produto || item.id || item.product_key || '')
          : '';
    const limpo = nome.trim().toLowerCase();
    if (limpo) vistos.add(limpo);
  }
  return [...vistos];
}

export function manualLiberado(liberados) {
  return (
    Array.isArray(liberados) &&
    (liberados.includes('manual') || liberados.includes('combo'))
  );
}

export function sessaoDaRespostaGoogle(dados) {
  if (!dados || typeof dados !== 'object') return null;
  const token = typeof dados.token === 'string' ? dados.token : '';
  const email = typeof dados.email === 'string' ? dados.email.trim().toLowerCase() : '';
  if (token.length < 20 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
  return { token, email, liberados: liberadosDaResposta(dados) };
}

export function mensagemErroGoogle(status, erroServidor) {
  const doServidor = typeof erroServidor === 'string' ? erroServidor.trim() : '';
  /* Mensagem do servidor só se for curta e não parecer segredo/eco técnico. */
  if (
    doServidor &&
    doServidor.length <= 220 &&
    !/credential|token|senha|bearer|jwt|eyJ/i.test(doServidor)
  ) {
    return doServidor;
  }
  if (status === 400 || status === 401) {
    return 'O Google não confirmou sua entrada agora. Toque de novo no botão do Google ou use o link no e-mail acima.';
  }
  if (status === 403) {
    return 'Não foi possível entrar com essa conta do Google. Confira se é o mesmo e-mail da compra ou use o link no e-mail acima.';
  }
  if (status === 404 || status === 501 || status === 503) {
    return 'Entrar com Google não está disponível agora. Use “Receber link de entrada no e-mail” acima — ele continua funcionando.';
  }
  if (status === 429) {
    return 'Muitas tentativas seguidas. Espere um minutinho e tente de novo, ou use o link no e-mail acima.';
  }
  return 'Não deu para entrar com Google agora. Confira sua internet e tente de novo, ou use o link no e-mail acima.';
}
