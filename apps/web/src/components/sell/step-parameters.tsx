'use client';

/**
 * Step 3: the parameters (SDD §3.24's `listing.toml`, as a form).
 *
 * Every field here is one the seller decides; everything the deployment or the appraiser decides is
 * shown read-only beside them, because a form that pretends a fixed value is a choice is lying. The
 * last thing the step does is ask `marginal-core` whether the spec is admissible —
 * `validate_spec`, the very function `create_listing` runs — so a refusal costs nothing and arrives
 * with its own code.
 */
import { Button } from '@/components/ui/button';
import { Done, Problem, SelectField, SwitchField, TextField } from '@/components/sell/fields';
import { ShowDetails } from '@/components/show-details';
import { useViewMode } from '@/components/view-mode';
import { DISCLOSURE_POLICIES, KNOWLEDGE_APPRAISER, type SellForm } from '@/lib/sell';

const PRIVACIES = ['Sealed', 'Open'] as const;

export function StepParameters({
  form,
  token,
  checking,
  verdict,
  onChange,
  onCheck,
}: {
  form: SellForm;
  token: string;
  checking: boolean;
  verdict: { readonly ok: boolean; readonly message: string } | null;
  onChange: (form: SellForm) => void;
  onCheck: () => void;
}) {
  const set = <K extends keyof SellForm>(key: K, value: SellForm[K]): void =>
    onChange({ ...form, [key]: value });

  if (useViewMode().mode === 'technical') {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="asset class" value="Knowledge" readOnly hint="The only class M1 runs." />
          <TextField
            label="appraiser"
            value={KNOWLEDGE_APPRAISER}
            readOnly
            hint="Its output schema is the appraiser's, not yours."
          />
          <TextField
            label="settlement token"
            value={token === '' ? 'none configured' : token}
            readOnly
            hint="From the deploy manifest; clearing allow-lists it."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="category"
            value={form.category}
            onChange={(value) => set('category', value)}
            hint="A governance category id. Categories decide which identity tier a buyer needs."
          />
          <TextField
            label="licence class"
            value={form.licenceClass}
            onChange={(value) => set('licenceClass', value)}
            hint="What the buyer may do with the good once delivered."
          />
          <TextField
            label="ask (R1, posted)"
            value={form.ask}
            onChange={(value) => set('ask', value)}
            hint="In whole tokens. R1 is the only rule built: a deal clears at exactly this ask when the appraised value V reaches it (AC-3), and otherwise there is no deal."
          />
          <TextField
            label="copies"
            value={form.maxCopies}
            onChange={(value) => set('maxCopies', value)}
            hint="How many buyers may ever take delivery."
          />
          <TextField
            label="leakage budget (bits)"
            value={form.budgetBits}
            onChange={(value) => set('budgetBits', value)}
            hint="The verdicts this listing can ever emit, in bits. When it is spent the contract refuses new appraisals."
          />
          <TextField
            label="π per bit"
            value={form.pricePerBit}
            onChange={(value) => set('pricePerBit', value)}
            hint="What you are paid per bit debited. SDD §3.24's default is half the ask over the budget."
          />
          <TextField
            label="judgement floor ℓ (%)"
            value={form.lFloorPercent}
            onChange={(value) => set('lFloorPercent', value)}
            hint="The share of the measured value judges can never take away. Stored as basis points."
          />
          <TextField
            label="challenge window (blocks)"
            value={form.challengeWindowBlocks}
            onChange={(value) => set('challengeWindowBlocks', value)}
            hint="How long a buyer has to dispute before proceeds are released."
          />
          <TextField
            label="delivery deadline (blocks)"
            value={form.deliveryDeadlineBlocks}
            onChange={(value) => set('deliveryDeadlineBlocks', value)}
            hint="After this, anyone may refund the buyer: the deadline is a height, not a clock."
          />
          <SelectField
            label="privacy default"
            value={form.privacy}
            options={PRIVACIES}
            onChange={(value) => set('privacy', value)}
            hint="Sealed publishes the outcome and commits to the components; Open publishes the components, and debits more."
          />
          <SelectField
            label="disclosure policy"
            value={form.disclosure}
            options={DISCLOSURE_POLICIES}
            onChange={(value) => set('disclosure', value)}
            hint="Who may see a sealed verdict's opening, and when."
          />
        </div>

        <SwitchField
          label="external judges allowed"
          checked={form.externalJudges}
          onChange={(value) => set('externalJudges', value)}
          hint="Judges can only take value off what the measurement found, never add to it."
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="outline" disabled={checking} onClick={onCheck}>
            {checking ? 'Asking the core…' : 'Check with the core'}
          </Button>
          <p className="text-xs text-muted-foreground">
            `validate_spec` is the contract&rsquo;s own check, run here before any gas is paid.
          </p>
        </div>
        {verdict === null ? null : verdict.ok ? (
          <Done>{verdict.message}</Done>
        ) : (
          <Problem>{verdict.message}</Problem>
        )}
      </div>
    );
  }

  // Plain mode: the four decisions a seller makes about money, and everything else, with the same
  // defaults and the same handlers, one click away under "Advanced settings".
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Asking price ($)"
          value={form.ask}
          onChange={(value) => set('ask', value)}
          hint="In dollars. A buyer pays exactly this, and only if your report turns out to be worth at least that much to them."
        />
        <TextField
          label="Copies"
          value={form.maxCopies}
          onChange={(value) => set('maxCopies', value)}
          hint="How many buyers can ever buy it."
        />
        <TextField
          label="Peek allowance"
          value={form.budgetBits}
          onChange={(value) => set('budgetBits', value)}
          hint="Each check gives a buyer a tiny hint about your report. This caps how much all checks together can ever reveal; when it’s used up, no more checks are possible."
        />
        <TextField
          label="Fee per hint ($)"
          value={form.pricePerBit}
          onChange={(value) => set('pricePerBit', value)}
          hint="What you’re paid for each unit of the allowance a check uses, whether or not it ends in a sale."
        />
      </div>

      <ShowDetails summary="Advanced settings" hint="sensible defaults are already filled in">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Kind of report" value="Knowledge" readOnly hint="The only kind supported today." />
          <TextField label="Value check" value={KNOWLEDGE_APPRAISER} readOnly hint="How a check measures what’s new." />
          <TextField
            label="Paid in"
            value={token === '' ? 'none configured' : token}
            readOnly
            hint="The test-money token this marketplace accepts."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Topic number"
            value={form.category}
            onChange={(value) => set('category', value)}
            hint="Decides what identity checks a buyer needs before checking it."
          />
          <TextField
            label="Licence type"
            value={form.licenceClass}
            onChange={(value) => set('licenceClass', value)}
            hint="What a buyer may do with the report once delivered."
          />
          <TextField
            label="Minimum value kept (%)"
            value={form.lFloorPercent}
            onChange={(value) => set('lFloorPercent', value)}
            hint="The share of the measured value outside reviewers can never take away."
          />
          <TextField
            label="Dispute window (blocks)"
            value={form.challengeWindowBlocks}
            onChange={(value) => set('challengeWindowBlocks', value)}
            hint="How long a buyer has to dispute before you’re paid. A block is about a second."
          />
          <TextField
            label="Delivery deadline (blocks)"
            value={form.deliveryDeadlineBlocks}
            onChange={(value) => set('deliveryDeadlineBlocks', value)}
            hint="If the report isn’t delivered by then, anyone can trigger the buyer’s refund."
          />
          <SelectField
            label="What a check publishes"
            value={form.privacy}
            options={PRIVACIES}
            onChange={(value) => set('privacy', value)}
            hint="Sealed publishes only whether there was a deal. Open publishes the scores too, which uses more of the allowance."
          />
          <SelectField
            label="Who may see sealed scores later"
            value={form.disclosure}
            options={DISCLOSURE_POLICIES}
            onChange={(value) => set('disclosure', value)}
            hint="The rule for opening a sealed result’s scores, and when."
          />
        </div>
        <SwitchField
          label="Allow outside reviewers"
          checked={form.externalJudges}
          onChange={(value) => set('externalJudges', value)}
          hint="A reviewer can only lower the measured value, never raise it."
        />
      </ShowDetails>

      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" disabled={checking} onClick={onCheck}>
          {checking ? 'Checking…' : 'Check my settings'}
        </Button>
        <p className="text-xs text-muted-foreground">
          The marketplace&rsquo;s own checks, run here before you pay anything.
        </p>
      </div>
      {verdict === null ? null : verdict.ok ? (
        <Done>Everything checks out. These are the same checks the marketplace makes when you register.</Done>
      ) : (
        <Problem>That didn&rsquo;t pass: {verdict.message}</Problem>
      )}
    </div>
  );
}
