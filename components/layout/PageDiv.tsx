import { cn } from "@/lib/utils";

export function PageDiv({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={cn("container mx-auto", className)}>{children}</div>
  )
}
