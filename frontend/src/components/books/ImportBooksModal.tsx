import React, { useRef, useState } from 'react';
import clsx from 'clsx';
import { useImportBooks } from '../../hooks/useBooks';
import type { ImportResult } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { Upload, Check } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface ImportBooksModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ImportBooksModal: React.FC<ImportBooksModalProps> = ({
  open,
  onOpenChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const importMutation = useImportBooks();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setResult(null);
  };

  const handleImport = () => {
    if (!selectedFile) return;

    importMutation.mutate(selectedFile, {
      onSuccess: (data) => {
        setResult(data);
      },
    });
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      /* Reset state on close */
      setSelectedFile(null);
      setResult(null);
      importMutation.reset();
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
    onOpenChange(nextOpen);
  };

  const isComplete = result !== null;
  const isLoading = importMutation.isPending;

  return (
    <Modal
      open={open}
      onOpenChange={handleClose}
      title="Import Books"
      description="Upload a Goodreads CSV export to import your library."
    >
      <div className="flex flex-col gap-5">
        {/* File input */}
        {!isComplete && (
          <div className="flex flex-col gap-3">
            <label
              htmlFor="csv-upload"
              className={clsx(
                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-border px-6 py-8',
                'text-foreground-muted transition-colors duration-fast',
                'hover:border-foreground-muted/40 hover:bg-surface-raised/50',
              )}
            >
              <Upload
                className="h-8 w-8 stroke-[1.5] text-foreground-muted/60"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                {selectedFile ? selectedFile.name : 'Choose a CSV file'}
              </span>
              <span className="text-xs">
                Accepts .csv files from Goodreads export
              </span>
            </label>
            <input
              ref={fileInputRef}
              id="csv-upload"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload CSV file"
            />
          </div>
        )}

        {/* Error */}
        {importMutation.isError && (
          <Alert variant="error" title="Import failed">
            {importMutation.error?.message ?? 'An unexpected error occurred.'}
          </Alert>
        )}

        {/* Result */}
        {isComplete && result && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-success-foreground">
              <Check className="h-5 w-5" aria-hidden="true" />
              <span className="text-sm font-medium">Import complete</span>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-foreground-muted">Imported</dt>
              <dd className="font-medium text-foreground">
                {result.imported_count}
              </dd>
              <dt className="text-foreground-muted">Skipped</dt>
              <dd className="font-medium text-foreground">
                {result.skipped_count}
              </dd>
            </dl>

            {result.errors.length > 0 && (
              <Alert variant="warning" title="Some rows had issues">
                <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs">
                  {result.errors.slice(0, 10).map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                  {result.errors.length > 10 && (
                    <li>…and {result.errors.length - 10} more</li>
                  )}
                </ul>
              </Alert>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          {isComplete ? (
            <Button variant="primary" onClick={() => handleClose(false)}>
              Done
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => handleClose(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={!selectedFile}
                loading={isLoading}
                onClick={handleImport}
              >
                Import
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

ImportBooksModal.displayName = 'ImportBooksModal';
