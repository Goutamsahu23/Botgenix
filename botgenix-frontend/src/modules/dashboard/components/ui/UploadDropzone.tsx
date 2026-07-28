import { UploadIcon } from "@/lib/icons";

type UploadDropzoneProps = {
  title: string;
  hint: string;
  browseLabel: string;
};

export function UploadDropzone({ title, hint, browseLabel }: UploadDropzoneProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-200 bg-neutral-50/50 px-6 py-10 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
        <UploadIcon className="size-5" />
      </div>
      <p className="mt-4 text-body-md font-medium text-neutral-700">{title}</p>
      <p className="mt-1 text-body-sm text-neutral-400">{hint}</p>
      <button type="button" className="btn btn-secondary mt-5 px-5 py-2.5 text-body-sm">
        {browseLabel}
      </button>
    </div>
  );
}
