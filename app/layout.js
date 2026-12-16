import { Geist, Figtree, DM_Sans, Urbanist } from "next/font/google";
import "./globals.css";
import { AppProvider } from "./context/AppContext";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
});

export const metadata = {
  title: "Creators.app — Registration, Login & Bookings",
  description: "Creator registration, login, website setup, and 1:1 call bookings platform",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}
    >
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
