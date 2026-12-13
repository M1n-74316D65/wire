import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { PwaRegister } from "@/components/PwaRegister";
import { getTheme } from "@/lib/theme";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "wire",
  description: "A quiet desk for the feeds you keep.",
  keywords: ["news", "headlines", "rss", "wire"],
  metadataBase: new URL("https://news.m1n.land"),
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "wire",
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
      {
        url: "/icon-dark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  const colorScheme =
    theme === "light" ? "light" : theme === "dark" ? "dark" : "light dark";
  const themeColor =
    theme === "light"
      ? "#f5f7f8"
      : theme === "dark"
        ? "#0e1114"
        : [
            { media: "(prefers-color-scheme: light)", color: "#f5f7f8" },
            { media: "(prefers-color-scheme: dark)", color: "#0e1114" },
          ];

  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    interactiveWidget: "resizes-content",
    colorScheme,
    themeColor,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getTheme();

  return (
    <html
      lang="en"
      data-theme={theme}
      className={outfit.variable}
    >
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
