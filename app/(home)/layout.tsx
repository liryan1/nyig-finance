import { AppSidebar } from "@/components/layout/nav/AppSidebar";
import { NavHeader } from "@/components/layout/nav/NavHeader";
import { SidebarProvider } from "@/components/ui/sidebar";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <NavHeader>{children}</NavHeader>
    </SidebarProvider>
  );
}
