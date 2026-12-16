import { ToastProvider } from "@/components/ui";
import { DashboardProvider } from "@/components/dashboard/DashboardContext";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { CallNotifications } from "@/components/dashboard/CallNotifications";
import { AuthGate } from "@/components/auth/AuthGate";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <ToastProvider>
        <DashboardProvider>
          <div className="flex min-h-screen bg-white">
            <Sidebar />
            <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
          </div>
          <CallNotifications />
        </DashboardProvider>
      </ToastProvider>
    </AuthGate>
  );
}
