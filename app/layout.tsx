import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";

import "@mantine/core/styles.css";

import {
  ColorSchemeScript,
  createTheme,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";

export const metadata: Metadata = {
  title: "The wrapped",
  description: "Create your wrapped of the year",
};

const theme = createTheme({
  colors: {
    //orange
    brand: [
      "#ffede9",
      "#fbdad3",
      "#f5b2a5",
      "#f08873",
      "#ec6448",
      "#ea4e2e",
      "#ea421f",
      "#d03414",
      //main color is 8
      "#be2d10",
      "#a32209",
    ],
    // jaune pale
    butterMilk: [
      "#fffde5",
      // main color is 1
      "#fff6b9",
      "#fff29e",
      "#ffeb69",
      "#ffe53f",
      "#ffe128",
      "#ffdf1b",
      "#e3c60e",
      "#c9b000",
      "#ae9700",
    ],
    // vert
    aquamarine: [
      "#ecfefa",
      "#d9fbf3",
      "#adf8e7",
      "#7ff5da",
      "#5ff2cf",
      "#4ef1c8",
      "#44f0c5",
      "#37d5ad",
      "#2abe99",
      // main color is 9
      "#089073",
    ],
  },
});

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
        <MantineProvider theme={theme}>
          <SessionProvider>{children}</SessionProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
