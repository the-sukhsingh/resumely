import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import CollapsibleSection from './editor/CollapseSection';

export default function ResumeFieldsLoading({ settings = false }: { settings?: boolean }) {
  const sections = settings
    ? ['Font Family', 'Font Size & Line Height', 'Spacing & Margins', 'Headings & Dividers', 'Accent Color']
    : ['Personal Information', 'Summary', 'Experience', 'Projects', 'Skills', 'Education', 'Certifications', 'Achievements'];
  const [open, setOpen] = useState(sections[0]);
  const fields = !settings && open === 'Personal Information'
    ? ['Full Name', 'Email', 'Phone', 'Location', 'LinkedIn', 'GitHub', 'Website']
    : [];

  return <div className="h-full overflow-y-auto" aria-busy="true">
    {sections.map(section => <CollapsibleSection
      key={section}
      title={section}
      isOpen={open === section}
      onToggle={() => setOpen(open === section ? '' : section)}
    >
      <div role="status" aria-label={`Loading ${section.toLowerCase()}`} className="p-3 space-y-3">
        {fields.length > 0 ? fields.map(label => <div key={label} className="space-y-1.5">
          <span className="text-xs font-medium">{label}</span>
          <Skeleton aria-hidden="true" className="h-9 w-full rounded-md" />
        </div>) : <><Skeleton aria-hidden="true" className="h-9 w-full rounded-md" /><Skeleton aria-hidden="true" className="h-9 w-2/3 rounded-md" /></>}
      </div>
    </CollapsibleSection>)}
  </div>;
}
