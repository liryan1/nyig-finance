import { Logo } from "@/components/labels/Logo";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useRouter } from "next/navigation";

export function AppSidebarLogo() {
  const { state } = useSidebar();
  const router = useRouter();
  const isCollapsed = state === "collapsed";
  const handleClick = () => router.push("/")

  return (
    <SidebarMenu className="p-0">
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[state=collapsed]:justify-center group-data-[state=collapsed]:items-end"
          onClick={handleClick}
        >
          <Logo h={isCollapsed ? 24 : 32} />
          <div className="truncate flex flex-col text-left leading-tight group-data-[state=collapsed]:hidden">
            <span className="text-2xl font-medium">Finance</span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}