'use client';

/**
 * The NEAR wallet (E13.1; SDD §3.2 "Next.js, NEAR wallet selector").
 *
 * Every state change is signed by the person's own wallet. The app builds a transaction
 * *descriptor* — contract, method, arguments, deposit, gas — and hands it here; no key, seed or
 * signature ever reaches the server, and the server never acts on a user's behalf.
 *
 * On a network no browser wallet knows (the local sandbox) `walletUrl` is null, so there is no
 * wallet to connect. On that network, and only there, the sandbox dev signer (E14.4,
 * `lib/devsigner.ts`) stands in: the operator pastes an account's key out of
 * `deploy/.keys/<profile>.json`, it stays in that browser, and `send()` keeps the shape below so no
 * page changes. It is a development aid — SDD §1.6's bar is a browser wallet on testnet — and
 * `DevSignerPanel` says so wherever the connect state shows. Everywhere else this file is the
 * wallet path, unchanged.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  WalletModuleFactory,
  WalletSelector,
} from '@near-wallet-selector/core';
import { setupWalletSelector } from '@near-wallet-selector/core';
import { setupHotWallet } from '@near-wallet-selector/hot-wallet';
import { setupIntearWallet } from '@near-wallet-selector/intear-wallet';
import { setupLedger } from '@near-wallet-selector/ledger';
import { setupMeteorWallet } from '@near-wallet-selector/meteor-wallet';
import { setupMyNearWallet } from '@near-wallet-selector/my-near-wallet';
import { setupNightly } from '@near-wallet-selector/nightly';
import { setupSender } from '@near-wallet-selector/sender';
import { setupModal, type WalletSelectorModal } from '@near-wallet-selector/modal-ui';
import '@near-wallet-selector/modal-ui/styles.css';

import { DevSignerPanel } from '@/components/dev-signer';
import type { WebConfig } from '@/lib/config';
import {
  type DevIdentity,
  type DevKeyStorage,
  type TxDescriptor,
  clearDevKey,
  devKeyStorage,
  devSignerAllowed,
  functionCallAction,
  loadDevKey,
  sendWithDevKey,
} from '@/lib/devsigner';
import { endpoints } from '@/lib/chain';
import { walletsFor, type WalletId } from '@/lib/wallets';

/** A call the page wants signed. The SDK's builders return exactly this shape. */
export type TxRequest = TxDescriptor;

interface WalletState {
  /** The signed-in account, or null when nobody is connected. */
  readonly accountId: string | null;
  /** Whether this network has a wallet at all. */
  readonly available: boolean;
  readonly ready: boolean;
  connect(): void;
  disconnect(): Promise<void>;
  /** Signs and sends one call, returning the transaction hash. */
  send(request: TxRequest): Promise<string>;
}

const WalletContext = createContext<WalletState | null>(null);

export function WalletProvider({
  config,
  children,
}: {
  config: WebConfig;
  children: React.ReactNode;
}) {
  const [selector, setSelector] = useState<WalletSelector | null>(null);
  const [modal, setModal] = useState<WalletSelectorModal | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const hasWallet = config.walletUrl !== null;
  // The dev signer is permitted on a local sandbox only, and `devSignerAllowed` is what decides it.
  const dev = devSignerAllowed(config);
  const available = hasWallet || dev;
  const [storage] = useState<DevKeyStorage | null>(() => devKeyStorage());
  const [identity, setIdentity] = useState<DevIdentity | null>(null);
  const [asking, setAsking] = useState(false);

  // The key this browser already holds, if any. It is read after mount, because `localStorage` does
  // not exist while this renders on the server, and exactly once: `loadDevKey` returns a fresh
  // object every time, so repeating it would be a render loop. `loadDevKey` refuses off a sandbox.
  const read = useRef(false);
  useEffect(() => {
    if (read.current) return;
    read.current = true;
    setIdentity(loadDevKey(config, storage));
  }, [config, storage]);

  useEffect(() => {
    if (!hasWallet) return;
    let live = true;
    // Each module is built against its own copy of wallet-selector's types, which differ only in
    // the wallet kind; the selector accepts any of them.
    const factories: Record<WalletId, () => WalletModuleFactory> = {
      'my-near-wallet': () =>
        setupMyNearWallet({ walletUrl: config.walletUrl ?? undefined }) as WalletModuleFactory,
      'meteor-wallet': () => setupMeteorWallet() as WalletModuleFactory,
      'hot-wallet': () => setupHotWallet() as WalletModuleFactory,
      'intear-wallet': () => setupIntearWallet() as WalletModuleFactory,
      nightly: () => setupNightly() as WalletModuleFactory,
      sender: () => setupSender() as WalletModuleFactory,
      ledger: () => setupLedger() as unknown as WalletModuleFactory,
    };
    void setupWalletSelector({
      network: config.network === 'mainnet' ? 'mainnet' : 'testnet',
      // The deployment's own RPCs, not wallet-selector's default: the CSP allows only those.
      fallbackRpcUrls: [...endpoints(config.rpcUrl)],
      modules: walletsFor(config.network).map((id) => factories[id]()),
    }).then((made) => {
      if (!live) return;
      setSelector(made);
      setModal(setupModal(made, { contractId: config.clearing, theme: 'dark' }));
      const account = made.store.getState().accounts.find((one) => one.active);
      setAccountId(account?.accountId ?? null);
      made.store.observable.subscribe((state) => {
        if (live) setAccountId(state.accounts.find((one) => one.active)?.accountId ?? null);
      });
    });
    return () => {
      live = false;
    };
  }, [hasWallet, config.clearing, config.network, config.rpcUrl, config.walletUrl]);

  const send = useCallback(
    async (request: TxRequest): Promise<string> => {
      if (dev) {
        if (identity === null) throw new Error('no sandbox dev key is loaded');
        return sendWithDevKey(config, identity, request);
      }
      if (selector === null) throw new Error('no wallet is connected');
      const wallet = await selector.wallet();
      // A near-api-js `Action`, which is what wallet-selector 10's wallets take (see
      // `functionCallAction`); the plain `{type, params}` shape fails with "Unsupported NAJ action".
      const outcome = await wallet.signAndSendTransaction({
        receiverId: request.contract,
        actions: [functionCallAction(request)],
      });
      return outcome?.transaction_outcome?.id ?? '';
    },
    [config, dev, identity, selector],
  );

  const value = useMemo<WalletState>(
    () => ({
      accountId: dev ? (identity?.accountId ?? null) : accountId,
      available,
      ready: dev || selector !== null,
      connect: () => (dev ? setAsking(true) : modal?.show()),
      disconnect: async () => {
        if (dev) {
          clearDevKey(storage);
          setIdentity(null);
          return;
        }
        const wallet = await selector?.wallet();
        await wallet?.signOut();
        setAccountId(null);
      },
      send,
    }),
    [accountId, available, dev, identity, modal, selector, send, storage],
  );

  return (
    <WalletContext.Provider value={value}>
      {children}
      {dev && (
        <DevSignerPanel
          config={config}
          storage={storage}
          identity={identity}
          asking={asking}
          onAsk={() => setAsking(true)}
          onClose={() => setAsking(false)}
          onUse={(next) => {
            // `acceptDevKey` has already proved the key against the node and kept it here.
            setIdentity(next);
            setAsking(false);
          }}
          onForget={() => {
            clearDevKey(storage);
            setIdentity(null);
          }}
        />
      )}
    </WalletContext.Provider>
  );
}

/** The wallet, from anywhere under the provider. */
export function useWallet(): WalletState {
  const state = useContext(WalletContext);
  if (state === null) throw new Error('useWallet must be used inside WalletProvider');
  return state;
}
