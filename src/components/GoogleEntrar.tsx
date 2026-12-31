import React from 'react';
import { Loader2 } from 'lucide-react';
import {
  clientIdGoogleValido,
  manualLiberado,
  mensagemErroGoogle,
  sessaoDaRespostaGoogle,
} from '@/lib/google-login.mjs';
import { contaApi } from '@/lib/salro';
import type { AccountSession } from '@/types';

/* Entrar com Google — opção EXTRA, abaixo do link no e-mail (principal).
   - Só aparece se GET /conta/google/config responder enabled + clientId
     válido. Desligado/erro/sem clientId = nada na tela (nunca CTA morto,
     nunca client ID inventado).
   - Botão oficial do Google Identity Services (renderButton), grande,
     em área de toque de pelo menos 56px de altura.
   - O callback manda só a credential para POST /conta/google; quem
     valida é o servidor. Credential/token/senha nunca são registrados
     nem guardados aqui — a sessão volta e segue o mesmo caminho de
     sempre (onLoggedIn -> sm-conta + atualizar liberados). */

interface RespostaGoogle {
  credential?: unknown;
}

interface GoogleIdApi {
  initialize: (opcoes: Record<string, unknown>) => void;
  renderButton: (elemento: HTMLElement, opcoes: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdApi } };
  }
}

const SCRIPT_GIS = 'https://accounts.google.com/gsi/client?hl=pt-BR';

let promessaScript: Promise<void> | null = null;
let clientInicializado = '';
let aoReceberAtual: ((resposta: RespostaGoogle) => void) | null = null;

function carregarBibliotecaGoogle(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (promessaScript) return promessaScript;
  promessaScript = new Promise<void>((resolve, reject) => {
    const existente = document.querySelector<HTMLScriptElement>(
      'script[data-salro-google="1"]'
    );
    const script = existente || document.createElement('script');
    const aoCarregar = () => resolve();
    const aoFalhar = () => {
      promessaScript = null;
      reject(new Error('biblioteca do Google não carregou'));
    };
    script.addEventListener('load', aoCarregar, { once: true });
    script.addEventListener('error', aoFalhar, { once: true });
    if (!existente) {
      script.src = SCRIPT_GIS;
      script.async = true;
      script.defer = true;
      script.dataset.salroGoogle = '1';
      document.head.appendChild(script);
    } else if (window.google?.accounts?.id) {
      resolve();
    }
  });
  return promessaScript;
}

export const GoogleEntrar: React.FC<{
  onLoggedIn: (session: AccountSession, msg: string, liberados?: string[]) => void;
}> = ({ onLoggedIn }) => {
  const [clientId, setClientId] = React.useState('');
  const [falhouCarregar, setFalhouCarregar] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState('');
  const holderRef = React.useRef<HTMLDivElement | null>(null);
  const busyRef = React.useRef(false);
  const onLoggedInRef = React.useRef(onLoggedIn);
  onLoggedInRef.current = onLoggedIn;

  /* 1) Pergunta ao servidor se o Google está ligado. Sem resposta
        válida, esta seção simplesmente não existe na tela. */
  React.useEffect(() => {
    let vivo = true;
    contaApi('/conta/google/config', 'GET')
      .then((dados) => {
        if (vivo) setClientId(clientIdGoogleValido(dados));
      })
      .catch(() => {
        /* desligado/indisponível: fica oculto, link no e-mail segue principal */
        if (vivo) setClientId('');
      });
    return () => {
      vivo = false;
    };
  }, []);

  const aoReceberCredential = React.useCallback(async (resposta: RespostaGoogle) => {
    const credential =
      typeof resposta?.credential === 'string' ? resposta.credential.trim() : '';
    if (!credential) {
      setMsg(
        'O Google não confirmou sua entrada agora. Toque de novo no botão do Google ou use o link no e-mail acima.'
      );
      return;
    }
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setMsg('Um momento… confirmando sua entrada com o Google.');
    try {
      const dados = await contaApi('/conta/google', 'POST', { credential });
      const sessao = sessaoDaRespostaGoogle(dados);
      if (!sessao) {
        throw new Error(
          'Não foi possível confirmar a sessão. Use o link no e-mail acima para entrar.'
        );
      }
      const texto = manualLiberado(sessao.liberados)
        ? 'Pronto! Você entrou com Google e o Manual completo foi liberado.'
        : 'Pronto! Você entrou com Google. Se a compra foi feita com outro e-mail, o acesso pago não abre nesta conta — use o link no e-mail da compra.';
      setMsg(texto);
      onLoggedInRef.current(
        { token: sessao.token, email: sessao.email },
        texto,
        sessao.liberados
      );
    } catch (e) {
      const status =
        e && typeof e === 'object' && 'status' in e
          ? Number((e as { status?: unknown }).status)
          : 0;
      setMsg(mensagemErroGoogle(status, e instanceof Error ? e.message : ''));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  /* 2) Com clientId válido, carrega a biblioteca oficial e desenha o
        botão oficial do Google. */
  React.useEffect(() => {
    if (!clientId) return;
    let vivo = true;
    aoReceberAtual = (resposta) => {
      void aoReceberCredential(resposta);
    };
    carregarBibliotecaGoogle()
      .then(() => {
        if (!vivo) return;
        const idApi = window.google?.accounts?.id;
        const holder = holderRef.current;
        if (!idApi || !holder) {
          setFalhouCarregar(true);
          return;
        }
        if (clientInicializado !== clientId) {
          idApi.initialize({
            client_id: clientId,
            callback: (resposta: RespostaGoogle) => {
              if (aoReceberAtual) aoReceberAtual(resposta);
            },
            ux_mode: 'popup',
            auto_select: false,
            cancel_on_tap_outside: true,
          });
          clientInicializado = clientId;
        }
        holder.innerHTML = '';
        /* O botão oficial "large" tem 40px de altura; a área de toque
           aqui é de pelo menos 56px (escala visual 1,4x, largura
           calculada para caber sem vazar da tela). */
        const larguraDisponivel = holder.parentElement?.clientWidth || 320;
        const largura = Math.max(
          200,
          Math.min(400, Math.floor(larguraDisponivel / 1.4))
        );
        idApi.renderButton(holder, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: largura,
          locale: 'pt-BR',
        });
        setFalhouCarregar(false);
      })
      .catch(() => {
        if (vivo) setFalhouCarregar(true);
      });
    return () => {
      vivo = false;
      aoReceberAtual = null;
      if (holderRef.current) holderRef.current.innerHTML = '';
    };
  }, [clientId, aoReceberCredential]);

  if (!clientId) return null;

  return (
    <section
      aria-label="Entrar com Google"
      className="space-y-3 rounded-2xl border border-[#D9E2F0] border-l-4 border-l-[#E60012] bg-[#FFFCF5] p-4"
    >
      <h3 className="text-base font-bold text-[#091835]">Entrar com Google</h3>
      <p className="text-sm text-[#2D3C57] leading-relaxed">
        Opção extra, se preferir. Use o <strong>mesmo e-mail da compra</strong>: se
        você entrar com um e-mail diferente, o acesso pago não abre.
      </p>
      {falhouCarregar ? (
        <p className="text-sm font-medium text-[#1B2A4A] leading-relaxed" role="status">
          Não deu para carregar o botão do Google agora. Use “Receber link de
          entrada no e-mail” acima — ele continua funcionando.
        </p>
      ) : (
        <div
          aria-busy={busy}
          className={`flex min-h-[56px] items-center justify-center overflow-hidden ${
            busy ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          <div ref={holderRef} style={{ transform: 'scale(1.4)' }} />
        </div>
      )}
      {busy && (
        <p className="flex items-center gap-2 text-sm font-medium text-[#1B2A4A]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Confirmando…
        </p>
      )}
      {msg && (
        <p className="text-sm font-medium text-[#1B2A4A] leading-relaxed" role="status">
          {msg}
        </p>
      )}
    </section>
  );
};
