import { LeakageMeter } from '@/components/listings/leakage-meter';
import { Row, Rows } from '@/components/listings/detail-rows';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { account, height, percent, short, tokens } from '@/lib/format';
import { pinNote, priceLine, type Pins } from '@/lib/listings';
import type { Leakage, Listing } from '@/lib/records';

/** A listing's full on-chain record, in the protocol's own words: Technical mode, or "Show the details". */
export function ListingDetails({ listing, leakage, pins }: { listing: Listing; leakage: Leakage | null; pins: Pins | null }) {
  const price = priceLine(listing);
  const pinned = pinNote(pins);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Price</CardTitle>
          <CardDescription>
            What the buyer pays if their own appraisal clears the rule. The price is the
            contract&rsquo;s, recomputed from the room&rsquo;s signed numbers (AC-1).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Rows>
            <Row label="rule">{price.rule === 'Posted' ? 'R1 · posted price' : price.rule}</Row>
            <Row label="ask">{price.ask === null ? '—' : tokens(price.ask)}</Row>
            <Row label="token">{account(listing.token)}</Row>
            <Row label="judgement floor" note="A judge can only discount from here (AC-41).">
              {percent(listing.l_floor_bps)}
            </Row>
            <Row label="external judges">
              {listing.external_judges_allowed ? 'allowed by the seller' : 'not allowed'}
            </Row>
            <Row label="copies">
              {listing.copies} of {listing.max_copies} sold
            </Row>
          </Rows>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Leakage budget</CardTitle>
          <CardDescription>
            Every appraisal reveals something, so every appraisal debits bits and pays the seller
            π per bit. When the budget is gone the contract refuses new appraisals (D4).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {leakage === null ? (
            <p className="text-sm text-muted-foreground">No leakage account.</p>
          ) : (
            <LeakageMeter leakage={leakage} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">The good</CardTitle>
          <CardDescription>
            Public metadata only. The good itself is sealed to a key no one holds outside an
            attested room.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Rows>
            <Row label="seller">{account(listing.seller)}</Row>
            <Row label="appraiser">{listing.appraiser}</Row>
            <Row label="asset class">{listing.asset_class}</Row>
            <Row label="category">{listing.category}</Row>
            <Row label="value class">{listing.value_class}</Row>
            <Row label="commitment" note="SHA-256(salt ‖ canonical good).">
              {short(listing.good_commitment, 10)}
            </Row>
            <Row label="ciphertext">{short(listing.ciphertext.sha256, 10)}</Row>
            <Row label="schema">{short(listing.schema_hash, 10)}</Row>
            <Row label="disclosure">{listing.disclosure_policy}</Row>
          </Rows>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Keys and pins</CardTitle>
          <CardDescription>
            Which code may open this good. A seller&rsquo;s pins hold until the seller opts in to a
            new build (SC-20).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Rows>
            <Row label="key mode">
              {listing.key_mode}
              {listing.key_mode === 'Ckd' ? ' · MPC chain key derivation' : ''}
            </Row>
            <Row label="key path">{short(listing.key_path_hash, 10)}</Row>
            <Row label="listing key">{listing.pk_l === null ? 'not provisioned yet' : short(listing.pk_l, 10)}</Row>
            <Row
              label="pins"
              note={
                pinned.follows
                  ? 'Follows governance: any measurement set governance approves may open it.'
                  : 'Only these measurements may open it.'
              }
            >
              {pinned.follows
                ? 'FollowGovernance'
                : pinned.hashes.map((hash) => <div key={hash}>{short(hash, 10)}</div>)}
            </Row>
            <Row label="windows" mono={false}>
              <span className="font-mono text-xs">
                challenge {height(listing.challenge_window_blocks)} blocks · delivery{' '}
                {height(listing.delivery_deadline_blocks)} blocks
              </span>
            </Row>
            <Row label="published">
              {listing.publish_height === null
                ? 'not published yet'
                : `block ${height(listing.publish_height)}`}
            </Row>
          </Rows>
        </CardContent>
      </Card>
    </div>
  );
}
