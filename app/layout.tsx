import type { Metadata } from "next";
import { Providers } from './components/Providers'

import "@mantine/core/styles.css";

import {
  ColorSchemeScript,
  mantineHtmlProps,
} from "@mantine/core";

export const metadata: Metadata = {
  title: "The wrapped",
  description: "Create your wrapped of the year",
};



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
