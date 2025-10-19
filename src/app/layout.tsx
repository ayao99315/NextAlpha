import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider, GlobalToast, AuthProvider } from "@/components/providers";
import { Toaster } from "sonner";
import "../styles/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NextAlpha",
  description: "NextAlpha is an AI-ready Next.js starter kit for rapid MVP development",
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  manifest: '/manifest.json',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {/* Pass initialUser to Header via Server → Client prop to ensure SSR shows avatar immediately */}
            {children}
          </AuthProvider>
          {/* Global Toast System */}
          <Toaster 
            richColors
            position="top-right"
            toastOptions={{
              duration: 4000,
            }}
          />
          <GlobalToast />
        </ThemeProvider>
      </body>
    </html>
  );
}
