import type { Metadata } from "next";
import { Anton, Montserrat } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/site/ThemeProvider";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Adriano Fiúza 5001 - PSOL-DF | Candidato a Deputado Federal",
  description:
    "Site de campanha de Adriano Fiúza, candidato a Deputado Federal pelo PSOL-DF, número 5001. Conheça as propostas, projetos e junte-se à nossa rede de apoio!",
  keywords: [
    "Adriano Fiúza",
    "PSOL-DF",
    "Deputado Federal",
    "5001",
    "campanha",
    "Brasília",
    "política",
    "direitos humanos",
    "cultura afro-brasileira",
    "comunidades de terreiro",
    "juventude negra",
  ],
  authors: [{ name: "Adriano Fiúza" }],
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M6 16 C6 8 12 4 16 4 C20 4 26 8 26 16 C26 24 20 28 16 28 C12 28 6 24 6 16 Z' fill='%23ff8608'/%3E%3Cpath d='M10 16 C12 20 14 22 16 22 C18 22 20 20 22 16 C20 12 18 10 16 10 C14 10 12 12 10 16 Z' fill='%231c0101'/%3E%3C/svg%3E",
  },
  openGraph: {
    title: "Adriano Fiúza 5001 - PSOL-DF | Candidato a Deputado Federal",
    description:
      "Conheça as propostas e projetos de Adriano Fiúza para Deputado Federal pelo PSOL-DF.",
    type: "website",
    locale: "pt_BR",
    siteName: "Adriano Fiúza 5001",
  },
  twitter: {
    card: "summary_large_image",
    title: "Adriano Fiúza 5001 - PSOL-DF",
    description: "Candidato a Deputado Federal pelo PSOL-DF. Conheça nossas propostas!",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Adriano Fiúza",
  jobTitle: "Candidato a Deputado Federal",
  worksFor: {
    "@type": "Organization",
    name: "PSOL-DF",
  },
  description:
    "Ativista das comunidades de terreiro e da periferia de Paranoá, no Distrito Federal. Candidato a Deputado Federal pelo PSOL-DF, número 5001.",
  knowsAbout: [
    "Direitos Humanos",
    "Cultura Afro-Brasileira",
    "Comunidades Tradicionais de Terreiro",
    "Juventude Negra",
    "População LGBTI+",
  ],
  url: "https://adrianofiuza.com.br",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${anton.variable} ${montserrat.variable} antialiased font-sans`}
      >
        {/* Suppress React DOM animation shorthand/non-shorthand conflict warnings from tw-animate-css.
            Must run as first script in body to intercept before React hydrates. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function shouldSuppress(args) {
                  try {
                    for (var i = 0; i < args.length; i++) {
                      if (typeof args[i] === 'string' && args[i].indexOf('animationDelay') !== -1) return true;
                      if (typeof args[i] === 'string' && args[i].indexOf('conflicting property is set') !== -1) return true;
                      if (typeof args[i] === 'string' && args[i].indexOf('Removing animationDelay') !== -1) return true;
                    }
                    return false;
                  } catch(e) { return false; }
                }
                var origWarn = console.warn;
                var origError = console.error;
                console.warn = function() { if (!shouldSuppress(arguments)) origWarn.apply(console, arguments); };
                console.error = function() { if (!shouldSuppress(arguments)) origError.apply(console, arguments); };
              })();
            `,
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          {children}
          <Toaster />
          <SonnerToaster position="top-center" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
