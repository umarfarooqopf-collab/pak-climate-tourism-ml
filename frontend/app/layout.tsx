import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Climate and Tourism in Pakistan | ML Health Risk Predictor",
  description:
    "An ML-Based Web Tool for Predicting Climate-Related Health Risks for Tourists in Pakistan. Master's Research Project.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-800 font-sans">
        <Navbar />
        <main className="flex-1 pb-16">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <div className="max-w-6xl mx-auto px-4">
            <p>
              Climate & Tourism in Pakistan: An ML-Based Web Tool for Predicting
              Climate-Related Health Risks for Tourists.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
