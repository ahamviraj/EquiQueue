'use client';

import FairnessWorkbench from './FairnessWorkbench';
import { useStartDemo } from '@/components/site/useStartDemo';

export default function LandingWorkbench() {
  const start = useStartDemo();
  return <FairnessWorkbench onLaunchDemo={start} />;
}
