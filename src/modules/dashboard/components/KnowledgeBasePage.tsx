import { CuratedSourcesSection } from "./sections/CuratedSourcesSection";
import { DocumentUploadSection } from "./sections/DocumentUploadSection";
import { KnowledgeBaseFooterSection } from "./sections/KnowledgeBaseFooterSection";
import { KnowledgeBaseHeaderSection } from "./sections/KnowledgeBaseHeaderSection";
import { ManualQaSection } from "./sections/ManualQaSection";
import { SyncWebsiteSection } from "./sections/SyncWebsiteSection";

export function KnowledgeBasePage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
        <KnowledgeBaseHeaderSection />

        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
          <div className="flex flex-col gap-6">
            <DocumentUploadSection />
            <SyncWebsiteSection />
            <ManualQaSection />
          </div>
          <CuratedSourcesSection />
        </div>
      </div>

      <KnowledgeBaseFooterSection />
    </div>
  );
}
