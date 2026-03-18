import type { Metadata } from "next";
import "./globals.css";
import { Web3Provider } from "@/components/Web3Provider";

export const metadata: Metadata = {
  title: "Mantle Oracle — AI-Powered Ecosystem Intelligence",
  description:
    "Live dashboard with AI agent for the Mantle blockchain ecosystem. Track CeDeFi flows, mETH staking, yields, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
