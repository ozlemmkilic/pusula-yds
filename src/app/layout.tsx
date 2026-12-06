import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Pusula · YDS çalışma koçun', description: 'Hedefine giden yol, her gün küçük bir adım. Kişiselleştirilmiş YDS çalışma planı.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="tr" suppressHydrationWarning><body>{children}</body></html>; }
