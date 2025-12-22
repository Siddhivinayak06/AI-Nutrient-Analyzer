import { ProfileProvider } from "@/components/ProfileContext";
import { Providers } from "@/components/Providers";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans bg-gray-50 text-gray-900">
        <Providers>
          <ProfileProvider>{children}</ProfileProvider>
        </Providers>
      </body>
    </html>
  );
}
