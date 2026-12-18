import { ReactNode, useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ClientSidebar } from "./ClientSidebar";
import { useAuth } from "@/hooks/useAuth";
import { AssessmentPublishedListener } from "@/components/assessment/AssessmentPublishedListener";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { AdminSupportNotifications } from "@/components/admin/AdminSupportNotifications";
import { BottomNav } from "@/components/navigation/BottomNav";
import { Loader2, Menu } from "lucide-react";
import { InviteOfferBanner } from "@/components/invite/InviteOfferBanner";
import { HyroxReminders } from "@/components/hyrox/HyroxReminders";


interface ClientLayoutProps {
  children: ReactNode;
}

export function ClientLayout({ children }: ClientLayoutProps) {
  const { user, loading } = useAuth();
  const { isAdmin } = useAdminCheck();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-dvh flex w-full bg-background overflow-x-hidden">
        <ClientSidebar />
        <main className="relative flex-1 min-w-0">
          {/* Mobile Header */}
          <header className="md:hidden sticky top-0 z-40 flex h-[calc(3.75rem+env(safe-area-inset-top))] items-center justify-between border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-4 pt-[env(safe-area-inset-top)]">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="h-9 w-9 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent">
                <Menu className="h-4 w-4" strokeWidth={1.4} />
              </SidebarTrigger>
              <div className="flex items-center gap-2">
                <img src="/favicon.png" alt="Gabriel Baú" className="h-5 w-5 object-contain" />
                <span className="text-sm font-bold tracking-[0.08em] text-sidebar-foreground">GABRIEL BAÚ</span>
              </div>
            </div>
            {isAdmin && <AdminSupportNotifications />}
          </header>
          {/* Desktop admin notifications */}
          {isAdmin && (
            <div className="hidden md:flex absolute top-5 right-8 z-50">
              <AdminSupportNotifications />
            </div>
          )}
          <div className={`app-content min-w-0 px-4 py-6 sm:px-6 md:px-8 md:py-10 xl:px-12 max-w-[1280px] mx-auto w-full ${isAdmin ? "pb-10 md:pb-16" : "pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-16"}`}>
            {!isAdmin && <InviteOfferBanner />}
            {!isAdmin && <HyroxReminders userId={user.id} />}
            {children}
          </div>

        </main>
        {!isAdmin && <BottomNav />}
        {!isAdmin && user && <AssessmentPublishedListener userId={user.id} />}
      </div>
    </SidebarProvider>
  );
}
