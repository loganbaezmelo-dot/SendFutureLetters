import './globals.css';

export const metadata = {
  title: 'SendFutureLetters',
  description: 'Send a free plain-text letter to your future self.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
