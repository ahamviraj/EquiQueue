import type { Metadata } from 'next';
import { Suspense } from 'react';
import LoginView from '@/components/site/LoginView';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main id="main">
      <Suspense fallback={null}><LoginView /></Suspense>
    </main>
  );
}
