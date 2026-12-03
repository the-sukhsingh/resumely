'use client';

import ResumeWorkspace, { type WorkspaceNavigation, type EditorTab, type MobileEditorTab } from '@/components/resume/ResumeWorkspace';
import ResumeFieldsLoading from '@/components/resume/ResumeFieldsLoading';
import PDFLoading from '@/components/resume/preview/helper/pdf-loading';

import { useParams, useRouter } from "@/lib/navigation";
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { useAuth } from '@/context/AuthContext';
import ChatPanel from '@/components/resume/ChatPanel';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from "@/components/navigation/Link";
import { useMemo, useRef, useState, useEffect } from 'react';
import { EditorForm } from '@/components/resume/editor/EditorForm';
import { ResumeData, ResumeSettings, ResumeTemplate } from '@/types/resume';

import SettingsPanel, { DEFAULT_SETTINGS } from '@/components/resume/SettingsPanel';
import debounce from 'lodash/debounce';
import dynamic from "@/components/ClientLazy";
const ResumePreview = dynamic(() => import('@/components/resume/preview/resume-preview'), {
  ssr: false,
  loading: () => <div role="status" className="h-full"><PDFLoading message="Loading preview" description="Preparing the PDF viewer." /></div>,
});
import CoverLetterPreview from '@/components/resume/preview/CoverLetterPreview';
import { createPdfBlob } from '@/lib/pdf/create-pdf-blob';
import { createBlobUrl, revokeBlobUrl } from '@/lib/pdf/create-blob-url';
import Manager from '@/components/resume/preview/manager';
import { downloadFile } from '@/lib/pdf/download-file';
import { createPdfToImages } from '@/lib/pdf/create-pdf-to-image';

export default function ResumeVersionPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<EditorTab>('editor');
  const [mobileTab, setMobileTab] = useState<MobileEditorTab>('preview');
  const navigation = { activeTab, setActiveTab, mobileTab, setMobileTab };
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const resume = useQuery(api.resumeVersions.getResumeVersionById, {
    versionId: id as Id<'resumeVersions'>,
  });

  useEffect(() => {
    if (!isLoading && resume) {
      if (!user || user._id !== resume.userId) {
        router.replace(`/r/${id}`);
      }
    }
  }, [isLoading, user, resume, id, router]);


  if (resume === undefined || isLoading || (resume && (!user || user._id !== resume.userId))) {
    const pending = () => {};
    return <ResumeWorkspace
      navigation={navigation}
      toolbar={<Manager loading activeView="resume" setActiveView={pending} isDownloading={false} onDownloadImage={pending} onDownloadPdf={pending} handleViewPdf={pending} handleCopyCoverLetter={pending} />}
      preview={<div role="status" className="h-full"><PDFLoading message="Loading resume" description="Your preview will appear when the resume is ready." /></div>}
      editor={<ResumeFieldsLoading />}
      agent={<div role="status" className="p-4 space-y-3"><p className="text-xs text-muted-foreground">Loading conversation…</p><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>}
      settings={<ResumeFieldsLoading settings />}
    />;
  }

  if (resume === null) {
    return (
      <>
        {/* TODO: Add Proper UI */}
        <div className="flex items-center justify-center h-[calc(100vh-4rem)] text-muted-foreground">
          Resume not found.
          <Link href="/resume">
            <Button variant="link" className="ml-2">
              Back to list
            </Button>
          </Link>
        </div>
      </>
    );
  }

  return <ResumeEditorContent key={resume._id} resume={resume} resumeId={id} navigation={navigation} />;
}

function ResumeEditorContent({
  resume,
  resumeId,
  navigation,
}: {
  resume: ResumeData & {
    _id: Id<'resumeVersions'>;
    masterResumeId?: Id<'resumeVersions'>;
    isMasterResume: boolean;
    userId: Id<'users'>;
  };
  resumeId: string;
  navigation: WorkspaceNavigation;
}) {
  const masterById = useQuery(
    api.masterResumes.getMasterResumeById,
    !resume.isMasterResume && resume.masterResumeId
      ? { resumeId: resume.masterResumeId }
      : 'skip'
  );

  const masterByUser = useQuery(
    api.masterResumes.getMasterResumeByUser,
    !resume.isMasterResume && (!resume.masterResumeId || masterById === null) && resume.userId
      ? { userId: resume.userId }
      : 'skip'
  );

  const masterResume = resume.isMasterResume
    ? null
    : (masterById ?? masterByUser ?? null);

  const [activeView, setActiveView] = useState<'resume' | 'cover-letter'>('resume');
  const [draft, setDraft] = useState<ResumeData>(resume);
  const [previewDraft, setPreviewDraft] = useState<ResumeData>(resume);
  const isEditingRef = useRef(false);
  const editingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<ResumeTemplate>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('resumely_preferred_template');
      if (saved === 'latex' || saved === 'classic') return saved;
    }
    return 'classic';
  });

  const handleThemeChange = (newTheme: ResumeTemplate) => {
    setSelectedTheme(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('resumely_preferred_template', newTheme);
    }
  };
  const [settings, setSettings] = useState<ResumeSettings>(
    (resume as ResumeData & { settings?: ResumeSettings }).settings ?? DEFAULT_SETTINGS
  );

  const updateResumeVersion = useMutation(api.resumeVersions.updateResumeVersion);

  const debouncedPreviewUpdate = useMemo(
    () =>
      debounce((nextDraft: ResumeData) => {
        setPreviewDraft(nextDraft);
      }, 500),
    []
  );

  const debouncedSave = useMemo(
    () =>
      debounce(
        (nextDraft: ResumeData) => {
          const payload = {
            ...nextDraft,
            certifications: nextDraft.certifications ?? undefined,
            achievements: nextDraft.achievements ?? undefined,
          };
          void updateResumeVersion({
            versionId: resumeId as Id<'resumeVersions'>,
            ...payload,
            matchScore: undefined, // Don't save matchScore to version, it will be recalculated when needed
          });
        },
        3000
      ),
    [resumeId, updateResumeVersion]
  );

  // Sync preview (and draft) when Convex data changes externally (e.g. AI edits)
  useEffect(() => {
    if (isEditingRef.current) return;
    setDraft(resume);
    setPreviewDraft(resume);
    if (resume.settings) {
      setSettings(resume.settings);
    }
    // Store in local storage for easy access on pages like /train
    localStorage.setItem('resumely_create_resume_draft', JSON.stringify({
      ...resume,
      settings: resume.settings ?? settings
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resume]);

  const handleDraftChange = (nextDraft: ResumeData) => {
    // Mark as editing so the useEffect above doesn't overwrite local changes
    isEditingRef.current = true;
    if (editingTimerRef.current) clearTimeout(editingTimerRef.current);
    editingTimerRef.current = setTimeout(() => { isEditingRef.current = false; }, 5000);
    setDraft(nextDraft);
    debouncedPreviewUpdate(nextDraft);
    debouncedSave(nextDraft);
    
    // Store in local storage
    const nextDraftWithSettings = { ...nextDraft, settings };
    localStorage.setItem('resumely_create_resume_draft', JSON.stringify(nextDraftWithSettings));
  };

  const handleSettingsChange = (nextSettings: ResumeSettings) => {
    setSettings(nextSettings);
    const nextDraft = { ...draft, settings: nextSettings };
    setDraft(nextDraft);
    setPreviewDraft(nextDraft);
    // Store in local storage
    localStorage.setItem('resumely_create_resume_draft', JSON.stringify(nextDraft));
  };


  const handleDownloadPdf = async () => {
    const blob = await createPdfBlob({ resumeData: previewDraft, theme: selectedTheme });
    const newUrl = createBlobUrl({ blob });
    const link = document.createElement('a');
    link.href = newUrl;
    link.download = `${previewDraft.personalInfo.name || 'resume'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  const handleDownloadImage = async () => {
    setIsDownloading(true);
    try {
      const pdfBlob = await createPdfBlob({ resumeData: previewDraft, theme: selectedTheme });
      const imageBlobs = await createPdfToImages({ pdfBlob, scale: 3 });
      const safeName = (previewDraft.personalInfo.name || 'resume').replace(/\s+/g, '_');

      for (let i = 0; i < imageBlobs.length; i++) {
        const blob = imageBlobs[i];
        const url = createBlobUrl({ blob });
        const fileName =
          imageBlobs.length === 1
            ? `${safeName}.png`
            : `${safeName}_Page_${i + 1}.png`;
        downloadFile({ url, fileName });
        setTimeout(() => revokeBlobUrl({ url }), 2000);
        if (i < imageBlobs.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
      }
      setIsDownloading(false);
    } catch (error) {
      console.error('Error downloading image:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleViewPdf = async () => {
    const blob = await createPdfBlob({ resumeData: previewDraft, theme: selectedTheme });
    const url = createBlobUrl({ blob });
    window.open(url, '_blank');
  };


  const handleCopyCoverLetter = () => {
    navigator.clipboard.writeText(previewDraft.coverLetter || '');
  };

  return <ResumeWorkspace
    navigation={navigation}
    toolbar={<Manager
      resumeId={resumeId}
      resumeName={previewDraft.name}
      handleViewPdf={handleViewPdf}
      isDownloading={isDownloading}
      onDownloadPdf={handleDownloadPdf}
      onDownloadImage={handleDownloadImage}
      activeView={activeView}
      setActiveView={setActiveView}
      handleCopyCoverLetter={handleCopyCoverLetter}
      isMaster={resume.isMasterResume}
      theme={selectedTheme}
      onThemeChange={handleThemeChange}
    />}
    preview={activeView === 'resume'
      ? <ResumePreview resumeData={previewDraft} theme={selectedTheme} />
      : <CoverLetterPreview resumeData={previewDraft} />}
    editor={<EditorForm data={draft} onChange={handleDraftChange} masterResume={masterResume} isChildResume={!resume.isMasterResume} />}
    agent={<ChatPanel versionId={resumeId as Id<'resumeVersions'>} />}
    settings={<SettingsPanel resumeId={resumeId} settings={settings} onChange={handleSettingsChange} />}
  />;
}
