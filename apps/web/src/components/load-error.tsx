import { LoadErrorView } from '@/components/load-error-view';
import { errorCode } from '@/lib/chain';

/** A view that did not answer, reduced on the server to its code: an `Error` cannot cross to the client. */
export function LoadError({ error, rpcUrl }: { error: unknown; rpcUrl: string }) {
  return <LoadErrorView code={errorCode(error)} rpcUrl={rpcUrl} />;
}
