"use server";
import MobileMenu from "@/components/myUI/Sidebar/MobileMenu";
import Sidebar from "@/components/myUI/Sidebar/Sidebar";
import { auth } from "@/lib/auth";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await auth();

  return (
    <div className="flex h-full min-h-0 max-w-screen min-w-0 grow">
      <Sidebar />
      <MobileMenu user={user} />
      <div className="h-full min-h-0 min-w-0 grow overflow-y-auto p-3">
        {children}
      </div>
    </div>
  );
}
