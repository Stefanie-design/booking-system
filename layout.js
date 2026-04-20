export const metadata = {
  title: 'Buchungstool',
  description: 'Desk- und Parkplatz-Buchungssystem',
};

import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
