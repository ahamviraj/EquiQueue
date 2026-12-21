'use client';

import { PROJECTS } from '@/lib/projects-data';
import { Card, FileList, PageTitle } from '@/components/dashboard/parts';

export default function FilesPage() {
  return (
    <>
      <PageTitle title="Files & sync" sub="All project files and their sync status (simulated, no real files)" />
      <div className="grid gap-5 lg:grid-cols-2">
        {PROJECTS.map((p) => (<Card key={p.id} title={p.name}><FileList files={p.files} /></Card>))}
      </div>
    </>
  );
}
