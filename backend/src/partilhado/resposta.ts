/** Resposta de sucesso única para toda a API: { sucesso: true, dados }. */
export const ok = <T>(dados: T) => ({ sucesso: true as const, dados });
