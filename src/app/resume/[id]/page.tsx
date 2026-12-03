'use client';

import { useIsMobile } from '@/hooks/use-mobile';

import { useParams, useRouter } from "@/lib/navigation";
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Id } from '../../../../convex/_generated/dataModel';
import { useAuth } from '@/context/AuthContext';
import ChatPanel from '@/components/resume/ChatPanel';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Button } from '@/components/ui/button';
import Link from "@/components/navigation/Link";
import { useMemo, useRef, useState, useEffect } from 'react';
import { EditorForm } from '@/components/resume/editor/EditorForm';
import { ResumeData, ResumeSettings, ResumeTemplate } from '@/types/resume';

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import SettingsPanel, { DEFAULT_SETTINGS } from '@/components/resume/SettingsPanel';
import debounce from 'lodash/debounce';
import dynamic from "@/components/ClientLazy";
const ResumePreview = dynamic(() => import('@/components/resume/preview/resume-preview'), { ssr: false });
import CoverLetterPreview from '@/components/resume/preview/CoverLetterPreview';
import { Clipboard, Message2, Settings } from '@duo-icons/react';
import { FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createPdfBlob } from '@/lib/pdf/create-pdf-blob';
import { createBlobUrl, revokeBlobUrl } from '@/lib/pdf/create-blob-url';
import Manager from '@/components/resume/preview/manager';
import { downloadFile } from '@/lib/pdf/download-file';
import { createPdfToImages } from '@/lib/pdf/create-pdf-to-image';

export default function ResumeVersionPage() {
  const { id } = useParams<{ id: string }>();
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


  if (resume === undefined) {
    return (
      <>
        <div className='h-dvh p-3 space-y-2 fixed inset-0 z-20 flex flex-col pt-14'>

          <div className="flex gap-2 flex-1">
            <Skeleton className="flex-1 h-full rounded-lg" />
            <Skeleton className="hidden md:block w-130 h-full rounded-lg" />
          </div>
        </div>
      </>
    );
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

  return <ResumeEditorContent key={resume._id} resume={resume} resumeId={id} />;
}

function ResumeEditorContent({
  resume,
  resumeId,
}: {
  resume: ResumeData & {
    _id: Id<'resumeVersions'>;
    masterResumeId?: Id<'resumeVersions'>;
    isMasterResume: boolean;
    userId: Id<'users'>;
  };
  resumeId: string;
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

  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<'editor' | 'agent' | 'setting'>('editor');
  const [mobileTab, setMobileTab] = useState<'preview' | 'editor' | 'agent' | 'setting'>('preview');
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

  return (
    <>
      <div className="flex flex-col h-dvh p-2 pt-14 bg-muted/80">
        <div className='absolute inset-0 noise dark:opacity-40'></div>

        {/* Desktop View: Side-by-side Resizable Panels */}
        {!isMobile && <div className="hidden md:block h-full w-full">
          <ResizablePanelGroup
            orientation="horizontal"
            className="w-full h-full gap-2"
          >
            <ResizablePanel minSize="32%" className='flex flex-col rounded-xl relative bg-background'>
              <div className='h-10 bg-background flex justify-between px-1' >
                <Manager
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
                />
              </div>
              {activeView === 'resume' ? (
                <ResumePreview resumeData={previewDraft} theme={selectedTheme} />
              ) : (
                <CoverLetterPreview resumeData={previewDraft} />
              )}

            </ResizablePanel>

            <ResizablePanel minSize="30%" defaultSize="35%" className='nobar relative pt-10 rounded-xl bg-background'>
              <Tabs defaultValue={activeTab} onValueChange={(val) => {
                setActiveTab(val as 'editor' | 'agent' | 'setting');
              }} className='absolute top-0 inset-x-0 border-b z-10' >
                <TabsList variant={"line"}>
                  <TabsTrigger value="editor" >
                    <span className="flex items-center gap-2 [&_.duo-icons-secondary-layer]:fill-teal-400">
                      <Clipboard size={18}  />
                      Editor
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="agent">
                    <span className="flex items-center gap-2 [&_.duo-icons-secondary-layer]:fill-rose-400">
                      <Message2 size={18} />
                      Agent
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="setting">
                    <span className="flex items-center gap-2 [&_.duo-icons-secondary-layer]:fill-purple-400">
                      <Settings size={18} />
                      Settings
                    </span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className={activeTab === 'editor' ? 'h-full' : 'hidden'}>
                <EditorForm
                  data={draft}
                  onChange={handleDraftChange}
                  masterResume={masterResume}
                  isChildResume={!resume.isMasterResume}
                />
              </div>
              <div className={activeTab === 'agent' ? 'h-full' : 'hidden'}>
                <ChatPanel versionId={resumeId as Id<'resumeVersions'>} />
              </div>
              <div className={activeTab === 'setting' ? 'h-full' : 'hidden'}>
                <SettingsPanel
                  resumeId={resumeId}
                  settings={settings}
                  onChange={handleSettingsChange}
                />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>}

        {/* Mobile View: Clean tabbed layout */}
        {isMobile && <div className="flex md:hidden flex-col h-full w-full overflow-hidden rounded-xl bg-background border border-border/50">
          {/* Top Segmented Navigation */}
          <div className="border-b border-border/60 bg-muted/20 px-1 py-1 shrink-0">
            <Tabs value={mobileTab} onValueChange={(val) => setMobileTab(val as typeof mobileTab)} className="w-full">
              <TabsList variant="line" className="w-full grid grid-cols-4 h-9">
                <TabsTrigger value="preview" className="text-xs px-1">
                  <span className="flex items-center gap-1.5 truncate">
                    <FileText className="size-3.5 shrink-0" />
                    <span>Preview</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger value="editor" className="text-xs px-1">
                  <span className="flex items-center gap-1.5 truncate [&_.duo-icons-secondary-layer]:fill-teal-400">
                    <Clipboard size={14} />
                    <span>Editor</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger value="agent" className="text-xs px-1">
                  <span className="flex items-center gap-1.5 truncate [&_.duo-icons-secondary-layer]:fill-rose-400">
                    <Message2 size={14} />
                    <span>Agent</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger value="setting" className="text-xs px-1">
                  <span className="flex items-center gap-1.5 truncate [&_.duo-icons-secondary-layer]:fill-purple-400">
                    <Settings size={14} />
                    <span>Config</span>
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Active Mobile View */}
          <div className="flex-1 overflow-hidden relative">
            <div className={cn("h-full flex flex-col", mobileTab === 'preview' ? 'flex' : 'hidden')}>
              <div className="min-h-10 bg-background flex items-center justify-between px-2 border-b border-border/40 shrink-0">
                <Manager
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
                />
              </div>
              <div className="flex-1 overflow-hidden">
                {activeView === 'resume' ? (
                  <ResumePreview resumeData={previewDraft} theme={selectedTheme} />
                ) : (
                  <CoverLetterPreview resumeData={previewDraft} />
                )}
              </div>

            </div>

            <div className={cn("h-full", mobileTab === 'editor' ? 'block' : 'hidden')}>
              <EditorForm
                data={draft}
                onChange={handleDraftChange}
                masterResume={masterResume}
                isChildResume={!resume.isMasterResume}
              />
            </div>

            <div className={cn("h-full", mobileTab === 'agent' ? 'block' : 'hidden')}>
              <ChatPanel versionId={resumeId as Id<'resumeVersions'>} />
            </div>

            <div className={cn("h-full", mobileTab === 'setting' ? 'block' : 'hidden')}>
              <SettingsPanel
                resumeId={resumeId}
                settings={settings}
                onChange={handleSettingsChange}
              />
            </div>
          </div>
        </div>}
      </div>
    </>
  );
}
