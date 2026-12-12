import type { Metadata } from "next";
import "@/app/globals.css";
import CustomCursor from "@/app/components/CustomCursor";
import {NextIntlClientProvider} from 'next-intl';
import {getMessages, unstable_setRequestLocale} from 'next-intl/server';
import {locales} from '../../locales.mjs';

export const metadata: Metadata = {
  title: "Portfolio Pau Melià 2024",
  description: "Portfolio de Frontend Developer.",
};

export function generateStaticParams() {
  return locales.map((locale) => ({locale}));
}

export default async function RootLayout({
  children,
  params: { locale }
}: Readonly<{
  children: React.ReactNode;
  params: { locale: string };
}>) {
 
  unstable_setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <CustomCursor />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
