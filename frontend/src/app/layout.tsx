import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Providers } from './providers';
const inter = Inter({ subsets: ['latin'], variable: '--font-inter-carregada', display: 'swap' });
export const metadata: Metadata = { title: 'AchaAqui | Encontre o melhor da sua cidade', description: 'Encontre profissionais, lojas e oportunidades perto de si. Apoie quem faz a sua comunidade crescer.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-MZ" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/material-symbols-outlined.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      {/* Extensões do browser (ex.: ColorZilla → cz-shortcut-listen) injectam atributos no <body> antes da hidratação. */}
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
        <Script id="preferencias-iniciais" strategy="beforeInteractive">
          {"(function(){try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches));var l=localStorage.getItem('pm-lang');if(l)document.documentElement.lang=l==='en'?'en':'pt-MZ'}catch(e){}})()"}
        </Script>
      </body>
    </html>
  );
}
