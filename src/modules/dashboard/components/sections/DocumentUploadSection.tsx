import { UploadIcon } from "@/lib/icons";
import { knowledgeBaseContent } from "../../constants/knowledgeBaseContent";
import { UploadDropzone } from "../ui/UploadDropzone";

export function DocumentUploadSection() {
  const { documentUpload } = knowledgeBaseContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
          <UploadIcon className="size-4" />
        </div>
        <h2 className="font-headline text-title-md text-neutral-900">
          {documentUpload.title}
        </h2>
      </div>
      <UploadDropzone
        title={documentUpload.dropzone.title}
        hint={documentUpload.dropzone.hint}
        browseLabel={documentUpload.dropzone.browseLabel}
      />
    </section>
  );
}
