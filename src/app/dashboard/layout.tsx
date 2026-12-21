import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { RoomProvider } from '@/lib/useRoom';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RoomProvider>
      <DashboardShell>{children}</DashboardShell>
    </RoomProvider>
  );
}
