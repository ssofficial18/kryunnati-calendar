import { RequireAuth } from '@/components/auth-provider';
import { Header } from '@/components/layout/header';
import { SidebarContent } from '@/components/layout/sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="flex min-h-screen">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r bg-card lg:block">
          <SidebarContent />
        </aside>
        <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
          <Header />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </RequireAuth>
  );
}
