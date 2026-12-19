"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useOrg } from "@/components/providers/OrgProvider";
import * as documentsApi from "@/lib/api/documents";
import { ApiError } from "@/lib/api/errors";
import type { Document } from "@/lib/api/types";
import { FileTextIcon, TrashIcon, UploadIcon } from "@/lib/icons";
import { useSelectedBot } from "../hooks/useSelectedBot";

export function KnowledgeBasePage() {
  const { currentOrgId } = useOrg();
  const { selectedBot, loading: botsLoading } = useSelectedBot();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFileName, setUploadFileName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(
    async (quiet = false) => {
      if (!selectedBot || !currentOrgId) {
        setDocuments([]);
        return;
      }
      if (!quiet) setLoading(true);
      try {
        setDocuments(
          await documentsApi.listByBot(selectedBot.id, currentOrgId),
        );
      } catch (cause) {
        setMessage(
          cause instanceof Error ? cause.message : "Could not load documents.",
        );
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    [currentOrgId, selectedBot],
  );

  useEffect(() => {
    queueMicrotask(() => void loadDocuments());
  }, [loadDocuments]);

  const processing = documents.some(
    (document) =>
      document.status === "PENDING" || document.status === "PROCESSING",
  );

  useEffect(() => {
    if (!processing) return;

    const timer = window.setInterval(() => void loadDocuments(true), 1500);
    return () => window.clearInterval(timer);
  }, [loadDocuments, processing]);

  async function upload(file: File) {
    if (!selectedBot || !currentOrgId) return;
    if (file.type && file.type !== "application/pdf") {
      setMessage("Only PDF files are supported.");
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    setUploadFileName(file.name);
    setMessage(null);
    try {
      const result = await documentsApi.uploadPdf(
        file,
        selectedBot.id,
        currentOrgId,
        setUploadProgress,
      );
      setDocuments((current) => {
        const withoutDuplicate = current.filter(
          (document) => document.id !== result.document.id,
        );
        return [result.document, ...withoutDuplicate];
      });
      setMessage("Upload complete. Indexing has started.");
      await loadDocuments(true);
    } catch (cause) {
      setMessage(
        cause instanceof ApiError && cause.status === 402
          ? "Your plan's document or storage limit has been reached. Upgrade to upload more PDFs."
          : cause instanceof Error
            ? cause.message
            : "The PDF could not be uploaded.",
      );
    } finally {
      setUploading(false);
      setUploadFileName("");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function removeDocument(document: Document) {
    if (!currentOrgId || !window.confirm(`Delete ${document.fileName}?`)) return;
    try {
      await documentsApi.remove(document.id, currentOrgId);
      setDocuments((current) => current.filter((item) => item.id !== document.id));
      setMessage("Document deleted.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not delete document.");
    }
  }

  function train() {
    if (documents.some((document) => document.status === "INDEXED")) {
      setMessage("Knowledge is live.");
    } else if (documents.length === 0) {
      setMessage("Upload a PDF before training your bot.");
    } else {
      setMessage("Your documents are still indexing. Status updates automatically.");
    }
  }

  if (botsLoading) {
    return <BrandLoader label="Loading bot…" className="min-h-[40vh] p-8 text-neutral-500" />;
  }

  if (!selectedBot) {
    return (
      <div className="m-6 rounded-2xl border-2 border-dashed border-neutral-200 bg-surface p-10 text-center lg:m-8">
        <h1 className="font-headline text-headline-sm text-neutral-900">
          Create a bot first
        </h1>
        <p className="mt-2 text-neutral-500">
          Documents need a bot to attach their knowledge to.
        </p>
        <Link href="/dashboard?create=1" className="btn btn-primary mt-5 inline-flex px-5 py-2.5">
          Create bot
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
        <section className="workspace-heading">
          <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
            Knowledge base
          </h1>
          <p className="mt-1 text-body-md text-neutral-500">
            Upload PDF knowledge for {selectedBot.name}.
          </p>
        </section>
        {message ? (
          <div className="rounded-xl bg-primary-50 p-4 text-body-sm text-primary-700">
            {message}
          </div>
        ) : null}
        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
          <div className="flex flex-col gap-6">
            <section className="workspace-panel rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
              <div className="mb-4 flex items-center gap-2">
                <UploadIcon className="text-primary-500" />
                <h2 className="font-headline text-title-md text-neutral-900">Upload PDF</h2>
              </div>
              <div
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  uploading
                    ? "border-primary-300 bg-primary-50/40"
                    : "border-neutral-200 bg-neutral-50/50"
                }`}
                onDragOver={(event) => {
                  if (!uploading) event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (uploading) return;
                  const file = event.dataTransfer.files[0];
                  if (file) void upload(file);
                }}
              >
                <UploadIcon className="size-8 text-neutral-400" />
                <p className="mt-3 text-body-md font-medium text-neutral-700">
                  Drag and drop a PDF here
                </p>
                <p className="mt-1 text-body-sm text-neutral-400">PDF files only</p>
                {uploading ? (
                  <div className="mt-5 w-full max-w-sm">
                    <div className="mb-2 flex items-center justify-between gap-4 text-body-sm">
                      <span className="truncate text-neutral-600">
                        {uploadFileName}
                      </span>
                      <span className="shrink-0 font-semibold text-primary-600">
                        {uploadProgress}%
                      </span>
                    </div>
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-neutral-200"
                      role="progressbar"
                      aria-label={`Uploading ${uploadFileName}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={uploadProgress}
                    >
                      <div
                        className="h-full rounded-full bg-primary-500 transition-[width] duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="mt-2 text-label-sm text-neutral-500">
                      {uploadProgress === 100
                        ? "Finishing upload…"
                        : "Uploading to your knowledge base…"}
                    </p>
                  </div>
                ) : null}
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void upload(file);
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  className="btn btn-secondary mt-5 px-5 py-2.5 disabled:opacity-50"
                  onClick={() => inputRef.current?.click()}
                >
                  {uploading ? <BrandLoader label={`Uploading ${uploadProgress}%`} size="small" inline /> : "Browse PDF"}
                </button>
              </div>
            </section>
            <section className="workspace-panel rounded-2xl border border-neutral-100 bg-surface p-5 opacity-70 shadow-sm">
              <h2 className="font-headline text-title-sm text-neutral-900">
                Website sync and manual Q&A
              </h2>
              <p className="mt-2 text-body-sm text-neutral-500">
                Coming soon — these sources are not yet connected to the backend.
              </p>
            </section>
          </div>
          <aside className="rounded-2xl bg-neutral-100 p-4 lg:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-headline text-title-sm text-neutral-900">Documents</h2>
              <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-label-sm font-semibold text-neutral-600">
                {documents.length}
              </span>
            </div>
            {loading ? (
              <BrandLoader label="Loading documents…" size="small" inline />
            ) : documents.length === 0 ? (
              <p className="text-body-sm text-neutral-500">No PDFs uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {documents.map((document) => (
                  <article key={document.id} className="flex items-center gap-3 rounded-xl bg-surface p-3 shadow-sm">
                    <FileTextIcon className="shrink-0 text-neutral-500" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-sm font-medium text-neutral-900">{document.fileName}</p>
                      <span className={`text-label-sm font-semibold ${
                        document.status === "INDEXED"
                          ? "text-emerald-600"
                          : document.status === "FAILED"
                            ? "text-red-600"
                            : document.status === "PROCESSING"
                              ? "text-amber-600"
                              : "text-primary-500"
                      }`}>
                        {document.status === "PENDING" || document.status === "PROCESSING"
                          ? <BrandLoader label={document.status === "PENDING" ? "Queued…" : "Indexing…"} size="small" inline />
                          : document.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${document.fileName}`}
                      className="text-neutral-400 hover:text-red-600"
                      onClick={() => void removeDocument(document)}
                    >
                      <TrashIcon />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
      <section className="mt-auto flex justify-end border-t border-neutral-200 bg-surface px-6 py-4 lg:px-8">
        <button type="button" className="btn btn-primary px-6 py-3" onClick={train}>
          Train bot
        </button>
      </section>
    </div>
  );
}
