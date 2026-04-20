import "./globals.css";

export const metadata = {
  title: "JWE Student Demo",
  description:
    "Next.js and Spring Boot request/response payload encryption demo",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
