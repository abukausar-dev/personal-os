import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Personal OS 2027 — Not Another Planner",
    description:
        "Dark-mode bento-grid Personal OS dashboard for daily habits, weekly time-blocking, 2027 life wheel, and interactive mind maps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
        >
            <body className="min-h-full bg-[#0b0c10] text-zinc-100 selection:bg-amber-500/30 selection:text-amber-200">
                {children}
            </body>
        </html>
    );
}
