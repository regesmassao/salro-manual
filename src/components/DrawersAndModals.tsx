import React from 'react';
import { BookOpen, CheckSquare, Loader2, LogOut, Search } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GoogleEntrar } from '@/components/GoogleEntrar';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, SecretInput, Select, Textarea } from '@/components/ui/input';
import { Sheet } from '@/components/ui/sheet';
import { ABOUT_PARAGRAPHS, MOMENTS } from '@/data/manual';
import { antiBot, contaApi, loadAccount, salroFeedback } from '@/lib/salro';
import type { AccountSession } from '@/types';

export const AccountSheet: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: AccountSession | null;
  unlocked: boolean;
  onLoggedIn: (session: AccountSession, msg: string, liberados?: string[]) => void;
  onLoggedOut: () => void;
}> = ({ open, onOpenChange, account, unlocked, onLoggedIn, onLoggedOut }) => {
  const [linkEmail, setLinkEmail] = React.useState('');
  const [linkMsg, setLinkMsg] = React.useState('');
  const [linkBusy, setLinkBusy] = React.useState(false);

  const [email, setEmail] = React.useState('');
  const [senha, setSenha] = React.useState('');
  const [armadilha, setArmadilha] = React.useState('');
  const [msg, setMsg] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const [resetOpen, setResetOpen] = React.useState(false);
  const [codigo, setCodigo] = React.useState('');
  const [senhaNova, setSenhaNova] = React.useState('');

  const handleMagicLink = async () => {
    const clean = linkEmail.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
      setLinkMsg('Digite seu e-mail da compra aqui em cima, depois toque no botão.');
      return;
    }
    setLinkBusy(true);
    setLinkMsg('Um momento…');
    try {
      const d = await contaApi('/conta/link-magico/pedir', 'POST', {
        email: clean,
        ...antiBot(armadilha),
      });
      setLinkMsg(
        String(d.aviso || 'Pronto! Abra seu e-mail e toque no botão vermelho para entrar.')
      );
    } catch (e) {
      setLinkMsg(e instanceof Error ? e.message : 'Não foi possível enviar agora.');
    } finally {
      setLinkBusy(false);
    }
  };

  const handleAuth = async (route: '/conta/entrar' | '/conta/criar', okText: string) => {
    setBusy(true);
    setMsg('Um momento…');
    try {
      const body = {
        email: email.trim().toLowerCase(),
        ...(route === '/conta/entrar' ? { senha } : {}),
        ...antiBot(armadilha),
      };
      const d = await contaApi(route, 'POST', body);
      if (route === '/conta/criar' && d.confirmarEmail === true) {
        setSenha('');
        setMsg(
          String(
            d.aviso ||
              'Confira seu e-mail e toque no link de confirmação para ativar a conta. Você ainda não entrou.'
          )
        );
        return;
      }
      if (typeof d.token !== 'string' || typeof d.email !== 'string') {
        throw new Error('Não foi possível confirmar a sessão. Tente entrar novamente.');
      }
      const session = { token: String(d.token), email: String(d.email) };
      setMsg(okText);
      onLoggedIn(session, okText);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Não foi possível entrar agora.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    setBusy(true);
    setMsg('Um momento…');
    try {
      const d = await contaApi('/senha/esqueci', 'POST', {
        email: email.trim().toLowerCase(),
        ...antiBot(armadilha),
      });
      setResetOpen(true);
      setMsg(String(d.aviso || 'Confira seu e-mail.'));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Erro ao enviar código.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    setMsg('Um momento…');
    try {
      const d = await contaApi('/senha/redefinir', 'POST', {
        email: email.trim().toLowerCase(),
        codigo: codigo.trim(),
        senha: senhaNova,
      });
      if (typeof d.token !== 'string' || typeof d.email !== 'string') {
        throw new Error('Senha alterada, mas não foi possível iniciar a sessão. Entre novamente.');
      }
      setResetOpen(false);
      onLoggedIn(
        { token: String(d.token), email: String(d.email) },
        'Senha nova criada e você já entrou.'
      );
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Código inválido ou expirado.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Sua conta Salro"
      description={
        account
          ? `Conectado como ${account.email}.${unlocked ? ' Manual completo liberado.' : ' Progresso guardado na sua conta.'}`
          : 'Comprou o Manual? Use o mesmo e-mail da compra. No primeiro acesso, crie a conta e confirme o endereço; depois poderá entrar por link mágico.'
      }
    >
      <div className="space-y-6">
        {account && (
          <div className="rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4 space-y-3">
            <p className="text-[0.9375rem] text-[#1B2A4A] leading-relaxed">
              Você já está conectado neste aparelho como{' '}
              <strong className="text-[#091835]">{account.email}</strong> — não precisa
              entrar de novo ao abrir pelo ícone. O login fica memorizado aqui até
              você tocar em sair.
              {unlocked
                ? ' Manual completo liberado pela sua compra — sem código.'
                : ' Seu progresso é guardado automaticamente na sua conta.'}
            </p>
            <Button variant="outline" size="lg" className="min-h-[48px]" onClick={onLoggedOut}>
              <LogOut className="h-4 w-4" />
              Sair da conta neste celular
            </Button>
          </div>
        )}

        {!account && (
        <>
        <div className="space-y-3.5">
          <h3 className="text-base font-bold text-[#091835]">1. Entrar por link (para contas já confirmadas)</h3>
          <p className="text-sm text-[#2D3C57] leading-relaxed">
            Já criou e confirmou sua conta? Digite o e-mail usado na compra para receber um link de entrada. É a primeira vez? Vá a “Criar conta grátis” abaixo e confirme o endereço; depois poderá pedir o link por aqui.
          </p>
          <div>
            <label htmlFor="conta-email-link" className="block text-sm font-semibold text-[#2D3C57] mb-1.5">
              Seu e-mail da compra
            </label>
            <Input
              id="conta-email-link"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={linkEmail}
              onChange={(e) => setLinkEmail(e.target.value)}
              className="h-[56px] text-[1rem]"
            />
          </div>
          <Button size="lg" className="w-full min-h-[56px] text-[0.9688rem] font-bold" disabled={linkBusy} onClick={handleMagicLink}>
            {linkBusy && <Loader2 className="h-4 w-4 animate-spin" />}
            Receber link de entrada no e-mail
          </Button>
          {linkMsg && <p className="text-sm font-medium text-[#1B2A4A] leading-relaxed">{linkMsg}</p>}
        </div>

        {/* Opção extra: só aparece se o servidor ligar o Google
            (enabled + clientId). O link no e-mail acima é o principal. */}
        <GoogleEntrar onLoggedIn={onLoggedIn} />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E6ECF5]" />
          <span className="mx-3 text-sm font-medium text-[#4A5A78]">ou</span>
          <div className="flex-grow border-t border-[#E6ECF5]" />
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#091835]">Outra opção: criar conta ou entrar com senha</h3>
          <p className="text-sm text-[#2D3C57] leading-relaxed">
            Primeiro acesso? Use o mesmo e-mail da compra, toque em “Criar conta grátis” e confirme o endereço pelo link enviado. Se já tem senha, informe-a aqui para entrar.
          </p>
          {/* honeypot anti-bot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={armadilha}
            onChange={(e) => setArmadilha(e.target.value)}
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />
          <div>
            <label htmlFor="conta-email" className="block text-sm font-semibold text-[#2D3C57] mb-1">
              Seu e-mail
            </label>
            <Input
              id="conta-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="conta-senha" className="block text-sm font-semibold text-[#2D3C57] mb-1">
              Sua senha <span className="font-normal text-[#4A5A78]">(mín. 8 caracteres)</span>
            </label>
            <SecretInput
              id="conta-senha"
              label="senha"
              autoComplete="current-password"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            variant="outline"
            disabled={busy}
            onClick={() => handleAuth('/conta/entrar', 'Pronto! Você entrou. Progresso guardado na conta.')}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Entrar
          </Button>
          <div className="flex items-center justify-center gap-3 text-sm font-semibold text-[#091835] pt-1">
            <button
              type="button"
              onClick={() => handleAuth('/conta/criar', 'Conta criada! Seu progresso agora fica guardado.')}
              className="hover:text-[#E60012] cursor-pointer"
            >
              Criar conta grátis
            </button>
            <span className="text-[#D9E2F0]" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleForgot}
              className="hover:text-[#E60012] cursor-pointer"
            >
              Esqueci minha senha
            </button>
          </div>

          {resetOpen && (
            <div className="mt-3 rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4 space-y-3">
              <p className="text-sm text-[#2D3C57]">
                Mandamos um código de 6 números para o seu e-mail. Ele vale por 30 minutos.
              </p>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="off"
                aria-label="Código de 6 números"
                placeholder="123456"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
              />
              <div>
                <label htmlFor="conta-senha-nova" className="block text-sm font-semibold text-[#2D3C57] mb-1">
                  Senha nova
                </label>
                <SecretInput
                  id="conta-senha-nova"
                  label="senha nova"
                  autoComplete="new-password"
                  placeholder="Senha nova"
                  value={senhaNova}
                  onChange={(e) => setSenhaNova(e.target.value)}
                />
              </div>
              <Button className="w-full" disabled={busy} onClick={handleReset}>
                Criar senha nova e entrar
              </Button>
            </div>
          )}

          {msg && <p className="text-sm font-medium text-[#1B2A4A]">{msg}</p>}
        </div>
        </>
        )}
      </div>
    </Sheet>
  );
};

export const FeedbackSheet: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ open, onOpenChange }) => {
  const [texto, setTexto] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ text: string; ok?: boolean } | null>(null);

  const handleSend = async () => {
    const clean = texto.trim();
    if (clean.length < 3) {
      setMsg({ text: 'Escreva um pouquinho mais, para a gente entender.' });
      return;
    }
    setBusy(true);
    setMsg({ text: 'Enviando…' });
    try {
      await salroFeedback(clean.slice(0, 1000));
      setTexto('');
      setMsg({ text: 'Recebido. Obrigado! É assim que o Manual melhora.', ok: true });
    } catch {
      setMsg({ text: 'Não foi possível enviar agora. Confira a internet e tente de novo.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="O que faltou?"
      description="Não achou uma resposta, ou algo ficou confuso? Vai sem seu nome — só o texto, para melhorar o Manual."
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="fb-texto" className="block text-sm font-semibold text-[#2D3C57] mb-1.5">
            O que faltou ou ficou confuso?
          </label>
          <Textarea
            id="fb-texto"
            rows={5}
            maxLength={1000}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: não achei como pedir o koseki"
          />
        </div>
        <Button className="w-full" disabled={busy} onClick={handleSend}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Enviar
        </Button>
        {msg && (
          <p className={`text-sm font-medium ${msg.ok ? 'text-[#137333]' : 'text-[#B42318]'}`}>
            {msg.text}
          </p>
        )}
      </div>
    </Sheet>
  );
};

export const SupportSheet: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultEmail: string;
}> = ({ open, onOpenChange, defaultEmail }) => {
  const [email, setEmail] = React.useState(defaultEmail);
  const [produto, setProduto] = React.useState('manual');
  const [texto, setTexto] = React.useState('');
  const [armadilha, setArmadilha] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ text: string; ok?: boolean } | null>(null);

  React.useEffect(() => {
    if (defaultEmail && !email) setEmail(defaultEmail);
  }, [defaultEmail, email]);

  const handleSend = async () => {
    const clean = texto.trim();
    if (clean.length < 3) {
      setMsg({ text: 'Escreva sua dúvida em poucas palavras.' });
      return;
    }
    setBusy(true);
    setMsg({ text: 'Enviando…' });
    try {
      const c = loadAccount();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (c?.token) headers.Authorization = `Bearer ${c.token}`;
      const r = await fetch('https://salro-auth.salro.workers.dev/suporte', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: email.trim(),
          produto,
          mensagem: clean,
          ...antiBot(armadilha),
        }),
      });
      const d = (await r.json().catch(() => ({}))) as Record<string, unknown>;
      if (!r.ok) throw new Error(String(d.erro || 'Não foi possível enviar agora.'));
      setTexto('');
      setMsg({ text: String(d.aviso || 'Recebido! Respondemos no seu e-mail.'), ok: true });
    } catch (e) {
      setMsg({
        text: `${e instanceof Error ? e.message : 'Erro'} Confira a internet e tente de novo.`,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Suporte Salro"
      description="Compra não liberou, conta ou dúvida no Manual? Respondemos no seu e-mail."
    >
      <div className="space-y-4">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={armadilha}
          onChange={(e) => setArmadilha(e.target.value)}
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <div>
          <label htmlFor="sup-email" className="block text-sm font-semibold text-[#2D3C57] mb-1.5">
            Seu e-mail da compra
          </label>
          <Input
            id="sup-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
          />
        </div>
        <div>
          <label htmlFor="sup-produto" className="block text-sm font-semibold text-[#2D3C57] mb-1.5">
            Produto
          </label>
          <Select id="sup-produto" value={produto} onChange={(e) => setProduto(e.target.value)}>
            <option value="manual">Salro Manual</option>
            <option value="salario">Salário</option>
            <option value="recibos">Recibos</option>
            <option value="meu-ir">Meu IR</option>
            <option value="outro">Outro</option>
          </Select>
        </div>
        <div>
          <label htmlFor="sup-texto" className="block text-sm font-semibold text-[#2D3C57] mb-1.5">
            Como podemos ajudar?
          </label>
          <Textarea
            id="sup-texto"
            rows={4}
            maxLength={2000}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: comprei e o capítulo continua bloqueado"
          />
        </div>
        <Button className="w-full" disabled={busy} onClick={handleSend}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Enviar para o suporte
        </Button>
        {msg && (
          <p className={`text-sm font-medium ${msg.ok ? 'text-[#137333]' : 'text-[#B42318]'}`}>
            {msg.text}
          </p>
        )}
      </div>
    </Sheet>
  );
};

export const OnboardingDialog: React.FC<{
  open: boolean;
  onSelectMoment: (id: string) => void;
  onFinish: () => void;
}> = ({ open, onSelectMoment, onFinish }) => {
  const [step, setStep] = React.useState<1 | 2 | 3>(1);

  return (
    <Dialog open={open} showClose={false} className="max-w-xl">
      {step === 1 && (
        <div className="space-y-5 animate-salro-enter">
          <div className="text-center">
            <div className="flex justify-center mb-3">
              <BrandMark tone="navy" size="md" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#091835]">Salro Manual</h1>
            <p className="text-sm font-medium text-[#2D3C57]">Brasileiro no Japão</p>
            <p className="mt-3 text-sm text-[#1B2A4A] leading-relaxed">
              O manual de quem já viveu a mudança, em formato de app: a experiência real de praticamente 5 anos morando e trabalhando no Japão.
            </p>
          </div>
          <div>
            <h2 className="text-base font-bold text-[#091835] mb-3">Em que momento você está?</h2>
            <div className="space-y-2">
              {MOMENTS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelectMoment(m.id);
                    setStep(2);
                  }}
                  className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] px-4 py-2.5 text-left text-sm font-medium text-[#091835] hover:border-[#091835] hover:bg-white transition-colors cursor-pointer"
                >
                  <span className="h-3 w-3 rounded-full border-2 border-[#4A5A78] shrink-0" aria-hidden="true" />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          </div>
          <Button variant="ghost" className="w-full" onClick={() => setStep(2)}>
            Agora não
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-salro-enter">
          <h2 className="text-xl font-bold tracking-tight text-[#091835]">
            Quem fez este manual
          </h2>
          <div className="space-y-3 font-serif text-[0.9688rem] leading-relaxed text-[#1B2A4A]">
            {ABOUT_PARAGRAPHS.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Button className="w-full mt-2" onClick={() => setStep(3)}>
            Continuar
          </Button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5 animate-salro-enter">
          <h2 className="text-xl font-bold tracking-tight text-[#091835]">Como usar</h2>
          <div className="space-y-3.5">
            <div className="flex items-start gap-3.5 rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4">
              <BookOpen className="h-5 w-5 text-[#091835] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#091835]">Leia por momentos</p>
                <p className="mt-0.5 text-sm text-[#2D3C57] leading-relaxed">
                  O livro é organizado pela sua jornada: cada momento mostra os capítulos certos para aquela fase.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4">
              <CheckSquare className="h-5 w-5 text-[#E60012] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#091835]">Marque os checklists</p>
                <p className="mt-0.5 text-sm text-[#2D3C57] leading-relaxed">
                  Procedimento no Japão é sequência de passos. Marque cada um quando fizer — fica salvo.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4">
              <Search className="h-5 w-5 text-[#091835] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#091835]">Busque pelo problema</p>
                <p className="mt-0.5 text-sm text-[#2D3C57] leading-relaxed">
                  Chegou uma carta da prefeitura? Escreva com as suas palavras — o app leva direto à parte do livro que resolve. No Início, comece pela pergunta grande e pelos atalhos: Etapa 1 (documentos), diagnóstico, capítulos, busca e glossário.
                </p>
              </div>
            </div>
          </div>
          <Button size="lg" className="w-full" onClick={onFinish}>
            Começar
          </Button>
        </div>
      )}
    </Dialog>
  );
};
