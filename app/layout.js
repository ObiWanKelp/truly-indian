import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GoogleProvider from "@/components/GoogleProvider";

export const metadata = {
  title: "Truly Indian — Discover India's Hidden Gems",
  description:
    "A community-driven travel guide to India's most remarkable places — from iconic cities to secret corners.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <GoogleProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </GoogleProvider>
      </body>
    </html>
  );
}
