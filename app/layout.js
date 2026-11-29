import './globals.css';

export const metadata = {
  title: 'FarmGo — Farm to vendor. Direct.',
  description: 'Direct agricultural produce marketplace with shared transport estimates and fair mandi rates.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#F7F9F4',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F7F9F4] text-[#1B2A1F] antialiased min-h-screen selection:bg-[#E8F5E9] selection:text-[#2E7D32]">
        <div className="w-full min-h-screen flex flex-col relative bg-[#F7F9F4]">
          {children}
        </div>
      </body>
    </html>
  );
}
