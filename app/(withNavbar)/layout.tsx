import Navbar from "@/components/myUI/Navbar";
import "../globals.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-full min-h-0 min-w-0 grow flex-col">
      <Navbar />
      {children}
    </div>
  );
}
