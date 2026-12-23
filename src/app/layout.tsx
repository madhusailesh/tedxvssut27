import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
export const metadata: Metadata = {
  title: "TEDxVSSUT | Dialects of Discovery",
  description: "Independently organized TED event at VSSUT, Burla",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-white flex flex-col min-h-screen">

        
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer /> 
      </body>
    </html>
  );
}