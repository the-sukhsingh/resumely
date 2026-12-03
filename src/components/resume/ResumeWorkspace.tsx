import { type ReactNode } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clipboard, Message2, Settings } from '@duo-icons/react';
import { FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export type EditorTab = 'editor' | 'agent' | 'setting';
export type MobileEditorTab = 'preview' | EditorTab;
export interface WorkspaceNavigation {
  activeTab: EditorTab;
  setActiveTab: (tab: EditorTab) => void;
  mobileTab: MobileEditorTab;
  setMobileTab: (tab: MobileEditorTab) => void;
}
interface Props {
  navigation: WorkspaceNavigation;
  toolbar: ReactNode;
  preview: ReactNode;
  editor: ReactNode;
  agent: ReactNode;
  settings: ReactNode;
}

export default function ResumeWorkspace({ navigation, toolbar, preview, editor, agent, settings }: Props) {
  const isMobile = useIsMobile();
  const { activeTab, setActiveTab, mobileTab, setMobileTab } = navigation;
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
                {toolbar}
              </div>
              {preview}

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
                {editor}
              </div>
              <div className={activeTab === 'agent' ? 'h-full' : 'hidden'}>
                {agent}
              </div>
              <div className={activeTab === 'setting' ? 'h-full' : 'hidden'}>
                {settings}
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
                {toolbar}
              </div>
              <div className="flex-1 overflow-hidden">
                {preview}
              </div>

            </div>

            <div className={cn("h-full", mobileTab === 'editor' ? 'block' : 'hidden')}>
              {editor}
            </div>

            <div className={cn("h-full", mobileTab === 'agent' ? 'block' : 'hidden')}>
              {agent}
            </div>

            <div className={cn("h-full", mobileTab === 'setting' ? 'block' : 'hidden')}>
              {settings}
            </div>
          </div>
        </div>}
      </div>
    </>
  );
}
