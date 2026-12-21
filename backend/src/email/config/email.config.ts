export interface EmailConfig {
  modo: string;
  remetente?: string;
  smtp: { host?: string; porta: number; seguro: boolean; utilizador?: string; senha?: string };
}

export function carregarEmailConfig(): EmailConfig {
  return {
    modo: process.env.EMAIL_MODO || 'log',
    remetente: process.env.EMAIL_REMETENTE,
    smtp: {
      host: process.env.SMTP_HOST,
      porta: Number(process.env.SMTP_PORTA || 587),
      seguro: process.env.SMTP_SEGURO === '1',
      utilizador: process.env.SMTP_UTILIZADOR || undefined,
      senha: process.env.SMTP_SENHA || undefined,
    },
  };
}
