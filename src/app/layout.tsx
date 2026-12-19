import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Correo del Polo Norte",
  description:
    "Escribe tu carta para Santa Claus, envíala al Polo Norte y recibe una postal navideña llena de magia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#efe1c6] font-sans text-[#1f140e] antialiased selection:bg-[#6b1116] selection:text-[#fdf6e7]">
        {children}
      </body>
    </html>
  );
}
