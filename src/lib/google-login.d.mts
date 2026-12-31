export function clientIdGoogleValido(dados: unknown): string;
export function liberadosDaResposta(dados: unknown): string[];
export function manualLiberado(liberados: unknown): boolean;
export function sessaoDaRespostaGoogle(
  dados: unknown
): { token: string; email: string; liberados: string[] } | null;
export function mensagemErroGoogle(status: unknown, erroServidor: unknown): string;
