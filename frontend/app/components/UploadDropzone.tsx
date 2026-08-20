"use client";

import { useState, useRef, DragEvent } from "react";

type Props = {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
};

export default function UploadDropzone({ onFileSelect, selectedFile }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrag(e: DragEvent, active: boolean) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(active);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  }

  function handleBrowseClick() {
    inputRef.current?.click();
  }

  function formatSize(bytes: number) {
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div
      onDragEnter={(e) => handleDrag(e, true)}
      onDragOver={(e) => handleDrag(e, true)}
      onDragLeave={(e) => handleDrag(e, false)}
      onDrop={handleDrop}
      onClick={handleBrowseClick}
      className={`
        border rounded-sm p-10 text-center cursor-pointer transition-all duration-200
        ${isDragging
          ? "border-rust bg-rust/5 border-solid scale-[1.01]"
          : selectedFile
          ? "border-sage bg-sage/5 border-solid"
          : "border-dashed border-border bg-surface hover:border-ink-muted"
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelect(file);
        }}
        className="hidden"
      />

      {selectedFile ? (
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-sage/15 flex items-center justify-center text-sage font-semibold text-sm">
            {selectedFile.name.split(".").pop()?.toUpperCase()}
          </div>
          <div className="text-left">
            <p className="font-medium text-ink text-sm">{selectedFile.name}</p>
            <p className="text-ink-muted text-xs">{formatSize(selectedFile.size)} · ready to upload</p>
          </div>
        </div>
      ) : (
        <>
          <p className="text-ink font-medium mb-1">
            {isDragging ? "Drop it here" : "Drag a PDF or text file here"}
          </p>
          <p className="text-ink-muted text-sm">or click to browse</p>
        </>
      )}
    </div>
  );
}