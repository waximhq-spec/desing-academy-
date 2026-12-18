import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/design-system/fonts";
import { ToastProvider } from "@/design-system/components";
import { site } from "@/strings/en";
import { colors } from "@/design-system/tokens";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: colors.paper.value,
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
