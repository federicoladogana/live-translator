import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Live Translator — Federico Ladogana",
  description:
    "Traduttore vocale in tempo reale. Parli al microfono, l'AI trascrive e traduce all'istante.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
