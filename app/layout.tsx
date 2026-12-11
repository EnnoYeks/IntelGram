import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "IntelGram", description: "Trusted shop pages and business records." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }