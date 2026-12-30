import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import journeyDesk from '@/assets/images/japan_journey_desk_1798305478003.jpg';
import { BrandMark } from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  DIAG_CHECKLIST,
  DIAG_MARCOS,
  DIAG_QUESTIONS,
  diagComputeResult,
  diagObjetivoEspelhado,
  diagProntidao,
} from '@/data/diagnostico';
import { urlSegura } from '@/data/manual';
import { cn } from '@/lib/utils';

interface DiagnosticoViewProps {
  answers: Record<string, string>;
  step: number;
  onUpdateAnswer: (key: string, value: string) => void;
  onStepChange: (step: number) => void;
  onReset: () => void;
  onFinishResult: (cat: string) => void;
  onOpenChecklist: (id: string) => void;
  onGoHome: () => void;
}

export const DiagnosticoView: React.FC<DiagnosticoViewProps> = ({
  answers,
  step,
  onUpdateAnswer,
  onStepChange,
  onReset,
  onFinishResult,
  onOpenChecklist,
  onGoHome,
}) => {
  const isResult = step >= DIAG_QUESTIONS.length;
  const countedRef = React.useRef(false);

  React.useEffect(() => {
    if (isResult && !countedRef.current) {
      countedRef.current = true;
      const r = diagComputeResult(answers);
      onFinishResult(r.cat);
    }
    if (!isResult) countedRef.current = false;
  }, [isResult, answers, onFinishResult]);

  if (isResult) {
    const r = diagComputeResult(answers);
    const cl = DIAG_CHECKLIST[r.cat] || null;
    return (
      <div className="mx-auto max-w-3xl space-y-6 pb-32 md:pb-6 animate-salro-enter">
        <p className="text-sm font-semibold text-[#2D3C57]">
          Etapa 1 <span aria-hidden="true">·</span> Descubra seu caminho <span aria-hidden="true">·</span> Grátis
        </p>

        <div className="overflow-hidden rounded-2xl bg-[#091835] text-white border-t-[3px] border-[#C9A227]">
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5">
            <BrandMark tone="light" size="md" className="hidden sm:block" />
            <div>
              <p className="text-sm font-semibold text-[#C9A227]">Seu caminho provável</p>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                {r.titulo}
              </h1>
              <p className="mt-3 text-[0.9688rem] text-[#DCE6F5] leading-relaxed">{r.desc}</p>
            </div>
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-7">
          <section>
            <p className="text-[0.9688rem] text-[#1B2A4A] leading-relaxed">{diagObjetivoEspelhado(answers)}</p>
            <p className="mt-2 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
              Se algo trava, não é falta de capacidade sua: é documento, ordem e prazo. Isso se resolve passo a passo, na ordem certa.
            </p>
          </section>

          <section className="border-t border-[#E6ECF5] pt-6">
            <h2 className="text-lg font-bold text-[#091835] mb-1">Sua prontidão hoje</h2>
            <p className="text-sm text-[#2D3C57] leading-relaxed mb-4">
              Barras calculadas só das suas respostas, para você enxergar onde está. Não é nota oficial nem promessa de visto.
            </p>
            <div className="space-y-3.5">
              {diagProntidao(answers).map((b) => (
                <div key={b.label}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[0.9375rem] font-semibold text-[#091835]">{b.label}</p>
                    <p className="text-sm font-bold text-[#091835] tabular-nums">{b.pct}%</p>
                  </div>
                  <div className="mt-1 h-2.5 rounded-full bg-[#E6ECF5]" role="img" aria-label={`${b.label}: ${b.pct}%`}>
                    <div className="h-2.5 rounded-full bg-[#091835]" style={{ width: `${b.pct}%` }} />
                  </div>
                  <p className="mt-0.5 text-[0.8125rem] text-[#2D3C57]">{b.nota}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-[#E6ECF5] pt-6">
            <h2 className="text-lg font-bold text-[#091835] mb-3">Seu próximo mês, em marcos</h2>
            <ol className="space-y-2.5">
              {DIAG_MARCOS[r.cat].map((m) => (
                <li key={m} className="text-[0.9375rem] text-[#1B2A4A] leading-relaxed">{m}</li>
              ))}
            </ol>
            <p className="mt-2.5 text-sm text-[#2D3C57] leading-relaxed">
              Marcos de preparo, não data de aprovação: quem decide o visto é o governo japonês, sem prazo prometido.
            </p>
          </section>

          <section className="border-t border-[#E6ECF5] pt-6">
            <h2 className="text-lg font-bold text-[#091835] mb-3">Onde pode travar</h2>
            {r.travas.length > 0 ? (
              <ul className="space-y-2.5">
                {r.travas.map((t, i) => (
                  <li key={i} className="flex items-start gap-3 text-[0.9375rem] text-[#1B2A4A] leading-relaxed">
                    <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-[#8A6D00]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[0.9375rem] text-[#2D3C57] leading-relaxed">
                Nenhuma trava apareceu nas suas respostas. Mesmo assim, confira a lista oficial atual antes de protocolar: documento incompleto atrasa ou gera decisão desfavorável.
              </p>
            )}
          </section>

          <section className="border-t border-[#E6ECF5] pt-6">
            <h2 className="text-lg font-bold text-[#091835] mb-4">Seus próximos 3 passos</h2>
            <ol className="space-y-3.5">
              {r.passos.map((p, i) => (
                <li key={i} className="flex items-start gap-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E60012] text-sm font-bold text-white tabular-nums mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-[0.9688rem] text-[#1B2A4A] leading-relaxed">{p}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-t border-[#E6ECF5] pt-6">
            <h2 className="text-lg font-bold text-[#091835] mb-3">Documentos, na ordem certa</h2>
            <ul className="space-y-2.5">
              {r.docs.map((d, i) => (
                <li key={i} className="flex items-start gap-3 text-[0.9375rem] text-[#1B2A4A] leading-relaxed">
                  <span className="mt-1 h-4 w-4 shrink-0 rounded border border-[#B9C8DF] bg-[#F7F9FC]" aria-hidden="true" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-3 rounded-xl border-2 border-[#B42318]/40 bg-[#FEF2F2] p-4 text-[0.9375rem] text-[#7A271A] leading-relaxed">
              <ShieldAlert className="h-5 w-5 shrink-0 text-[#B42318] mt-0.5" />
              <p>
                <strong className="font-bold">Aviso antifraude:</strong> nunca envie foto do <strong className="font-bold">My Number (マイナンバー)</strong>, passaporte ou documento de identidade por WhatsApp, redes sociais ou e-mail para desconhecidos. Peça o jūminhyō <strong className="font-bold">sem My Number</strong> e só entregue em órgãos oficiais.
              </p>
            </div>
            <p className="mt-3 rounded-xl bg-[#F4F7FB] border border-[#D9E2F0] p-4 text-sm text-[#1B2A4A] leading-relaxed">
              Documento em português entregue à Imigração do Japão vai com <strong className="text-[#091835]">tradução para japonês</strong>. Documento com validade curta (koseki, antecedentes) só peça perto da entrega.
            </p>
          </section>

          <section className="border-t border-[#E6ECF5] pt-6">
            <h2 className="text-lg font-bold text-[#091835] mb-3">Custo</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4">
                <p className="text-sm font-semibold text-[#2D3C57]">Em reais (R$)</p>
                <p className="mt-1 text-xl font-bold text-[#091835]">A conferir</p>
              </div>
              <div className="rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4">
                <p className="text-sm font-semibold text-[#2D3C57]">Em ienes (¥)</p>
                <p className="mt-1 text-xl font-bold text-[#091835]">A conferir</p>
              </div>
            </div>
            {r.cat === 'wh' && (
              <p className="mt-3 text-sm text-[#1B2A4A] leading-relaxed">
                A taxa do visto Working Holiday é <strong>isenta</strong>, segundo a fonte oficial consultada em 23/12/2026. Passagem, seguro e reserva inicial são por sua conta.
              </p>
            )}
            <p className="mt-2.5 text-sm text-[#2D3C57] leading-relaxed">
              Os custos desta base ainda não foram fechados com fonte e data, por isso mostramos “a conferir” — sem inventar número. R$ e ¥ sempre separados, nunca somados sem câmbio declarado.
            </p>
          </section>

          <section className="border-t border-[#E6ECF5] pt-6 space-y-4">
            <h2 className="text-lg font-bold text-[#091835]">Confira na fonte oficial</h2>
            <a
              href={urlSegura(r.link[1])}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D9E2F0] bg-white px-4 py-3 text-sm font-semibold text-[#091835] hover:bg-[#F1F5FB] transition-colors"
            >
              <span>{r.link[0]}</span>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#2D3C57]" />
            </a>
            <div className="rounded-xl bg-[#FFF8E1] border border-[#F0DFA0] p-4 text-sm text-[#6B5400] leading-relaxed">
              <strong>Não é promessa de visto.</strong> Quem decide é o governo japonês. Antes de protocolar, confira a lista atual no consulado da sua região ou na Agência de Imigração (ISA). Regra muda: fontes consultadas em <strong>23/12/2026</strong>.
            </div>
          </section>

          {cl && (
            <section className="border-t border-[#E6ECF5] pt-6">
              <h2 className="text-lg font-bold text-[#091835] mb-2">Quanto custa continuar</h2>
              <p className="text-[0.9688rem] text-[#1B2A4A] leading-relaxed">
                A Etapa 1 e o capítulo 1 são <strong>grátis</strong>. O Manual completo custa{' '}
                <strong>R$ 197 para os primeiros 100 leitores</strong> (depois R$ 997), pagamento único,
                Pix ou cartão no Brasil, com <strong>garantia de 7 dias</strong>. Preço e garantia ditos
                aqui, antes de qualquer cadastro — sem surpresa depois.
              </p>
              <a href="https://salro.com.br/manual/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#D9E2F0] bg-white px-4 py-3 text-sm font-semibold text-[#091835] hover:bg-[#F1F5FB] transition-colors">
                Ver o Manual completo e montar meu pedido
                <ExternalLink className="h-4 w-4 shrink-0 text-[#2D3C57]" />
              </a>
            </section>
          )}

          <div className="border-t border-[#E6ECF5] pt-6 space-y-3">
            {cl ? (
              <>
                <Button size="lg" className="w-full" onClick={() => onOpenChecklist(cl.id)}>
                  <span>{cl.label}</span>
                  <ArrowRight className="h-4 w-4 text-[#C9A227]" />
                </Button>
                <p className="text-sm text-[#2D3C57] leading-relaxed">
                  Abre a lista de documentos deste caminho, para marcar item por item. Fica salvo neste aparelho. Também é grátis.
                </p>
              </>
            ) : (
              <p className="text-sm text-[#2D3C57] leading-relaxed">
                Por isso, aqui não há botão de lista de documentos: juntar documento do caminho errado custa tempo e dinheiro. Faça os 3 passos acima e responda de novo quando algo mudar.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button variant="outline" onClick={() => onStepChange(DIAG_QUESTIONS.length - 1)}>
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </Button>
              <Button variant="outline" onClick={onReset}>
                <RotateCcw className="h-4 w-4" />
                Responder de novo
              </Button>
            </div>
            <Button variant="ghost" className="w-full" onClick={onGoHome}>
              Voltar ao Início
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const q = DIAG_QUESTIONS[step];
  const currentVal = answers[q.id] || '';
  const pct = Math.round(((step + 1) / DIAG_QUESTIONS.length) * 100);
  const numberVal = q.type === 'number' && currentVal !== 'naosei' ? currentVal : '';

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-32 md:pb-6 animate-salro-enter">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D3C57] hover:text-[#091835] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Sair
        </button>
        <p className="text-sm font-semibold text-[#2D3C57] tabular-nums">
          Pergunta {step + 1} de {DIAG_QUESTIONS.length} · {pct}%
        </p>
      </div>

      <Progress value={pct} label="Progresso do diagnóstico" />

      <Card className="overflow-hidden">
        {step === 0 && (
          <div className="relative h-36 w-full bg-[#EEF3FA] border-b border-[#E6ECF5]">
            <img
              src={journeyDesk}
              alt="Caderno de planejamento, caneta-tinteiro e chá sobre mesa clara"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[#091835] leading-snug [text-wrap:balance]">
            {q.q}
          </h1>
          <p className="mt-2 text-[0.9375rem] text-[#2D3C57] leading-relaxed">{q.help}</p>

          <div className="mt-6 space-y-2.5">
            {q.type === 'number' && (
              <div className="mb-3">
                <label htmlFor="diag-num" className="block text-sm font-semibold text-[#091835] mb-1.5">
                  Sua idade (só o número)
                </label>
                <Input
                  id="diag-num"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={110}
                  placeholder="Ex.: 28"
                  value={numberVal}
                  onChange={(e) => onUpdateAnswer(q.id, e.target.value.trim())}
                  className={cn(numberVal && 'border-[#091835] ring-1 ring-[#091835]')}
                />
              </div>
            )}

            {q.opts.map((o) => {
              const selected = currentVal === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onUpdateAnswer(q.id, o.value)}
                  className={cn(
                    'flex min-h-[54px] w-full items-center gap-3.5 rounded-xl border px-4 py-3 text-left text-[0.9688rem] font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]',
                    selected
                      ? 'border-[#091835] bg-[#091835] text-white'
                      : 'border-[#D9E2F0] bg-[#F7F9FC] text-[#091835] hover:border-[#091835]/40 hover:bg-white'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                      selected
                        ? 'border-[#C9A227] bg-[#C9A227] text-[#091835]'
                        : 'border-[#B9C8DF] bg-white text-transparent'
                    )}
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span>{o.label}</span>
                </button>
              );
            })}

            {q.extra && (
              <div className="pt-2">
                <label htmlFor="diag-extra" className="block text-sm font-semibold text-[#091835] mb-1.5">
                  {q.extra.label}
                </label>
                <Input
                  id="diag-extra"
                  type="text"
                  placeholder={q.extra.ph}
                  value={answers[q.extra.id] || ''}
                  onChange={(e) => onUpdateAnswer(q.extra!.id, e.target.value)}
                />
              </div>
            )}
          </div>

          <p className="mt-6 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
            Toque numa resposta e depois em Continuar. Se não souber, toque em “Não sei”. Suas respostas ficam só na memória desta abertura e não são enviadas para a internet.
          </p>
        </div>
      </Card>

      {/* Barra sólida fixa logo acima do menu inferior: sem transparência e sem sobrepor opções */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-20 border-t-2 border-[#C5D2E6] bg-white px-4 py-3 shadow-[0_-4px_14px_rgba(9,24,53,0.08)] md:static md:mt-5 md:rounded-2xl md:border md:border-[#D9E2F0] md:p-4 md:shadow-none">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <Button
            variant="outline"
            size="lg"
            className="min-h-[54px] px-5 text-[1rem] font-semibold bg-white"
            onClick={() => (step === 0 ? onGoHome() : onStepChange(step - 1))}
          >
            <ArrowLeft className="h-5 w-5" />
            Voltar
          </Button>
          <Button
            size="lg"
            className="flex-1 min-h-[54px] text-[1rem] font-bold bg-[#091835] hover:bg-[#16305f] text-white"
            disabled={!currentVal}
            onClick={() => {
              if (!currentVal) return;
              onStepChange(step + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {step === DIAG_QUESTIONS.length - 1 ? 'Ver meu resultado' : 'Continuar'}
            <ArrowRight className="h-5 w-5 text-[#C9A227]" />
          </Button>
        </div>
      </div>
    </div>
  );
};
