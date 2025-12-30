"use client";

import { SessionProvider } from "next-auth/react";
import { createTheme, MantineProvider } from "@mantine/core";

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

export function Providers({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: any;
}) {
  return (
    <SessionProvider session={session}>
      <MantineProvider theme={theme}>{children}</MantineProvider>
    </SessionProvider>
  );
}
