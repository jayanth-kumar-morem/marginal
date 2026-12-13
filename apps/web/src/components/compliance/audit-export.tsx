'use client';

import { useCallback, useRef, useState } from 'react';
import JSZip from 'jszip';
import { IconCheck, IconAlertTriangle, IconDownload, IconUpload } from '@tabler/icons-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ShowDetails } from '@/components/show-details';
import { useViewMode } from '@/components/view-mode';
import {
  EXPORT_FILES,
  exportFiles,
  exportName,
  type AuditExport,
  type Reverification,
} from '@/lib/compliance';
import { short } from '@/lib/format';

/** The zip's own file names, in the order a reader should open them. */
const NAMES = [
  EXPORT_FILES.manifest,
  EXPORT_FILES.entries,
  EXPORT_FILES.settlements,
  EXPORT_FILES.listings,
  EXPORT_FILES.certificates,
] as const;

async function buildZip(data: AuditExport): Promise<Blob> {
  const zip = new JSZip();
  for (const file of exportFiles(data)) zip.file(file.name, file.text);
  return zip.generateAsync({ type: 'blob' });
}

function save(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  // In the document and revoked on a timer: Firefox ignores a click on a detached anchor, and
  // revoking the URL in the same tick cancels the download before it has started.
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Reads the five files out of a zip the officer loaded back in. */
async function readZip(file: File): Promise<Record<string, string>> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const files: Record<string, string> = {};
  for (const name of NAMES) {
    const entry = zip.file(name);
    if (entry !== null) files[name] = await entry.async('string');
  }
  return files;
}

/**
 * The export and its re-verification (DRC-8: "the audit export re-verifies"; SPEC SC-22).
 *
 * The export is built from views alone — the audit entries, the settlement records, the listings'
 * public metadata and the certificate hashes — which is exactly why it re-verifies without a
 * signature from us. Loading it back in walks the chain again, folds the export's own entries into
 * a head, and names any entry that no longer matches. A chain that has moved on since the export
 * is reported as such rather than as a failure, because on a live deployment it always will have.
 *
 * The zip is assembled here in the browser; what the route handler supplies is the chain data and
 * `marginal-core`'s hash step, neither of which can run in a page.
 */
export function AuditExportCard() {
  const [data, setData] = useState<AuditExport | null>(null);
  const [busy, setBusy] = useState<'export' | 'verify' | null>(null);
  const [report, setReport] = useState<Reverification | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const technical = useViewMode().mode === 'technical';

  const build = useCallback(() => {
    setBusy('export');
    void fetch('/api/compliance?op=export')
      .then(async (response) => {
        const body = (await response.json()) as { export?: AuditExport; error?: string };
        if (body.export === undefined) throw new Error(body.error ?? 'the export was refused');
        setData(body.export);
        save(await buildZip(body.export), exportName(body.export.manifest));
        const { entries, settlements, certificates } = body.export.manifest;
        if (technical) {
          toast.success('Audit export downloaded', {
            description: `${entries} audit entries, ${settlements} settlements, ${certificates} certificate hashes. Load it back in below to re-verify it.`,
          });
        } else {
          toast.success('Log downloaded', {
            description: `${entries} log entries, ${settlements} payment records, ${certificates} deletion-receipt fingerprints. Load it back in below to check it.`,
          });
        }
      })
      .catch((error: unknown) => {
        toast.error(technical ? 'The export could not be built' : 'The download could not be built', {
          description: error instanceof Error ? error.message : String(error),
        });
      })
      .finally(() => setBusy(null));
  }, [technical]);

  const verify = useCallback((file: File) => {
    setBusy('verify');
    setReport(null);
    void readZip(file)
      .then(async (files) => {
        const response = await fetch('/api/compliance', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ files }),
        });
        const body = (await response.json()) as { report?: Reverification; error?: string };
        if (body.report === undefined) throw new Error(body.error ?? 'that is not an export');
        setReport(body.report);
      })
      .catch((error: unknown) => {
        toast.error(technical ? 'That export did not re-verify' : 'That download didn’t check out', {
          description: error instanceof Error ? error.message : String(error),
        });
      })
      .finally(() => setBusy(null));
  }, [technical]);

  return (
    <div className="space-y-4">
      <Separator />
      <div>
        <h3 className="font-display text-sm font-semibold tracking-tight">
          {technical ? 'Audit export' : 'Download the log'}
        </h3>
        {technical ? (
          <p className="pt-1 text-sm text-muted-foreground">
            A zip holding the audit entries, the settlement records, the listings&rsquo; public
            metadata and the certificate hashes, with a{' '}
            <span className="font-mono text-xs">manifest.json</span> naming the chain, the clearing
            account, the published head and the head recomputed from the entries. Every byte of it
            came from a contract view, so anyone can check it against the chain &mdash; including this
            page.
          </p>
        ) : (
          <p className="pt-1 text-sm text-muted-foreground">
            A zip file of the log, the payment records, the reports&rsquo; public details and the
            deletion-receipt fingerprints. Everything in it comes from the public record, so anyone
            can check it against that record &mdash; including this page, if you load it back in.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={build} disabled={busy !== null} className="rounded-md">
          <IconDownload className="mr-1 size-4" />
          {busy === 'export' ? 'Building…' : technical ? 'Build and download' : 'Download'}
        </Button>
        <Button
          variant="outline"
          disabled={busy !== null}
          className="rounded-md"
          onClick={() => picker.current?.click()}
        >
          <IconUpload className="mr-1 size-4" />
          {busy === 'verify' ? (technical ? 'Re-verifying…' : 'Checking…') : technical ? 'Re-verify an export' : 'Check a download'}
        </Button>
        <input
          ref={picker}
          type="file"
          accept=".zip,application/zip"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file !== undefined) verify(file);
          }}
        />
        {data === null || !technical ? null : (
          <span className="font-mono text-xs text-muted-foreground">
            last export: head {short(data.manifest.head, 8)} at sequence {data.manifest.head_seq}
          </span>
        )}
      </div>

      {report === null ? null : (
        <div
          className={`space-y-2 rounded-lg border px-4 py-3 ${
            report.holds ? 'border-brand-primary/40 bg-brand-primary/10' : 'border-amber-600/40'
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-medium">
            {report.holds ? (
              <IconCheck className="size-4 text-brand-primary" />
            ) : (
              <IconAlertTriangle className="size-4 text-amber-600" />
            )}
            {technical
              ? report.holds
                ? 'This export re-verifies against the chain.'
                : 'This export does not match the chain.'
              : report.holds
                ? 'This download matches the public record.'
                : 'This download doesn’t match the public record.'}
          </p>
          <ShowDetails>
            <dl className="grid gap-x-6 gap-y-1 font-mono text-xs sm:grid-cols-2">
              <Pair label="taken" value={report.manifest.exported_at} />
              <Pair label="clearing" value={report.manifest.clearing} />
              <Pair label="entries" value={String(report.manifest.entries)} />
              <Pair label="export head" value={short(report.manifest.head, 8)} />
              <Pair label="recomputed now" value={short(report.recomputed, 8)} />
              <Pair
                label="chain head"
                value={`${short(report.chainHead.head, 8)} at ${report.chainHead.seq}`}
              />
            </dl>
          </ShowDetails>
          {report.advanced ? (
            <p className="text-xs text-muted-foreground">
              {technical ? (
                <>
                  The chain has reached sequence {report.chainHead.seq} since this export was taken at{' '}
                  {report.manifest.head_seq}. Expected on a live deployment: the entries this export
                  covers are checked, and the later ones are simply not in it.
                </>
              ) : (
                'The log has grown since this download was made. That’s expected: the entries it has are checked, and newer ones simply aren’t in it.'
              )}
            </p>
          ) : null}
          {report.mismatches.length === 0 ? (
            technical ? (
              <p className="text-xs text-muted-foreground">
                Every entry in the export is still exactly what the chain says, and folding them gives
                the head the export recorded. What that settles is the audit chain: each entry commits
                to its event&rsquo;s payload, so an entry that still matches is an event that was not
                edited. Recomputing a settlement&rsquo;s own figures from the room&rsquo;s components
                is a different check, and <span className="font-mono">/verify</span> is where it runs.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Every entry in the download still matches the public record, so none of the recorded
                events has been edited. Checking a result&rsquo;s own price math is a separate check,
                on the Check the math page.
              </p>
            )
          ) : (
            <>
              {technical ? null : (
                <p className="text-xs">
                  {report.mismatches.length.toLocaleString('en-US')} of its entries don&rsquo;t match the
                  public record, or are missing from one side.
                </p>
              )}
              <ShowDetails summary="Show which entries">
                <ul className="space-y-1 text-xs">
                  {report.mismatches.slice(0, 20).map((mismatch) => (
                    <li key={`${mismatch.seq}-${mismatch.problem}`} className="font-mono">
                      seq {mismatch.seq}: {mismatch.problem}
                    </li>
                  ))}
                  {report.mismatches.length > 20 ? (
                    <li className="text-muted-foreground">
                      &hellip; and {report.mismatches.length - 20} more.
                    </li>
                  ) : null}
                </ul>
              </ShowDetails>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-all">{value}</dd>
    </div>
  );
}
