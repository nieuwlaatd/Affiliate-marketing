import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Rail from "@/components/shell/Rail";
import MobileNav from "@/components/shell/MobileNav";
import { RideProvider } from "@/lib/ride-context";
import { Analytics } from "@vercel/analytics/next";
import { PostHogProvider } from "./providers";
// import Script removed to use raw script for React 19 resource management

// Asphalt and Signal type: condensed heavy display + a calm, readable body.
const heading = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-heading",
  axes: ["wdth", "opsz"],
});

const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bestbikeforme.com"),
  title: {
    default: "Best Bike For Me | Find the Right E-Bike for Your Ride",
    template: "%s | Best Bike For Me",
  },
  description:
    "Find the e-bike that fits your budget, your body and your rides. 3 questions, 60 seconds: get 3 bikes checked for payload, battery safety, warranty and your state's rules.",
  keywords: [
    "best electric bike",
    "e-bike finder",
    "electric bike comparison",
    "e-bike reviews",
    "best ebike for commuting",
    "electric bike quiz",
    "compare e-bikes side by side",
    "best ebike under 1500",
    "class 3 ebike",
    "folding electric bike",
  ],
  openGraph: {
    siteName: "Best Bike For Me",
    title: "Best Bike For Me | Find the Right E-Bike for Your Ride",
    description:
      "3 questions, 60 seconds: get 3 e-bikes that fit your budget, body and rides, checked for payload, battery safety and your state's rules.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Bike For Me | Find the Right E-Bike for Your Ride",
    description:
      "3 questions, 60 seconds: get 3 e-bikes that fit your budget, body and rides, checked for payload, battery safety and your state's rules.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} h-full`} suppressHydrationWarning>
      <head>
        <script src="/theme.js" async />
        <script
          type="text/javascript"
          src="http://classic.avantlink.com/affiliate_app_confirm.php?mode=js&authResponse=5b23d2d53cdcedb17ed011938908d903b3fb25a5"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Best Bike For Me",
            url: "https://bestbikeforme.com",
            description: "Independent e-bike comparisons and a Fit Check that matches riders to bikes on specs, payload, battery safety and state rules.",
          })}}
        />
      </head>
      <body className="min-h-full antialiased">
        <PostHogProvider>
          <RideProvider>
            <div className="min-h-screen lg:flex">
              <Rail />
              <div className="flex min-w-0 flex-1 flex-col">
                <MobileNav />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </div>
          </RideProvider>
          <Analytics />
        </PostHogProvider>
      </body>
    </html>
  );
}
