import SessionProvider from "@/providers/SessionProvider";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { Poppins } from "next/font/google";
import { authOptions } from "@/app/api/auth/authOptions";
import { Toaster } from "sonner";
import { NuqsAdapter } from 'nuqs/adapters/next/app'
// @ts-ignore - allow importing global CSS without explicit type declarations
import "./globals.css";
import ReduxProvider from "@/providers/ReduxProvider";

const font = Poppins({ subsets: ["latin"], weight: ["200", "400", "500", "600", "800"], preload: false });

export const metadata: Metadata = {
  title: "Finance",
  description: "Finance management application",
  authors: [{ name: "Ryan Li", url: "https://github.com/liryan1" }],
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
    shortcut: ["/icon.svg"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en">
      <body
        className={`${font.className} antialiased`}
      >
        <ReduxProvider>
          <NuqsAdapter>
            <SessionProvider session={session}>
              {children}
            </SessionProvider>
            <Toaster closeButton richColors duration={3000} />
          </NuqsAdapter>
        </ReduxProvider>
      </body>
    </html>
  );
}
