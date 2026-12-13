'use client';

/**
 * Step 1: the file (E13.2, SDD §3.23 "drop a file").
 *
 * This is the only step that touches the seller's own document, and it is worth being explicit
 * about what happens to it: the bytes are read by this page, canonicalised here, committed to here
 * and sealed here. Nothing is uploaded until step 5, and what is uploaded then is ciphertext
 * (SDD §3.2, "all plaintext handling stays in the browser").
 */
import { FileUpload } from '@/components/ui/file-upload-1';
import { Problem } from '@/components/sell/fields';
import { useViewMode } from '@/components/view-mode';

/** A memo is small. The gateway's own cap is 16 MiB; this is the size a knowledge good really is. */
export const MAX_DOCUMENT_BYTES = 2 * 1024 * 1024;

export function StepFile({
  name,
  problem,
  onFile,
}: {
  name: string | null;
  problem: string | null;
  onFile: (file: File) => void;
}) {
  const technical = useViewMode().mode === 'technical';
  return (
    <div className="space-y-4">
      <FileUpload
        title={technical ? 'The good' : 'Your report'}
        description={
          technical
            ? 'A Markdown or plain-text document. It is read in this tab and never uploaded as it is.'
            : 'A Markdown or plain-text file, up to 2 MB. It’s read here in your browser and never uploaded as it is.'
        }
        accept=".md,.txt"
        maxSizeBytes={MAX_DOCUMENT_BYTES}
        uploaded={name === null ? null : { name, status: 'completed' }}
        onSelect={onFile}
      />
      {problem === null ? null : <Problem>{problem}</Problem>}
      <p className="text-xs text-muted-foreground">
        {technical
          ? 'Nothing leaves the browser here. The next step turns the file into the exact bytes the commitment is taken over, and shows you that commitment before anything is signed.'
          : 'Nothing leaves your computer at this step. Next you’ll see a preview of what a buyer’s check will compare, and your report’s fingerprint, before anything is signed.'}
      </p>
    </div>
  );
}
