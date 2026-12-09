import './globals.css';

export const metadata = {
  title: 'Bharat Tech Solutions | Refurbished Laptops & Laptop Repair in India',
  description: 'Certified refurbished laptops with warranty and expert in-house laptop repair services. Order directly on WhatsApp with fast support.',
  openGraph: {
    title: 'Bharat Tech Solutions - Refurbished Laptops & Repairs',
    description: 'Certified refurbished laptops with warranty and expert laptop repair in India.',
    siteName: 'Bharat Tech Solutions',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
