/** One drawing of a body: its revision number, the package version it first shipped in (or `next` until a release), and its fingerprint. */
export interface LedgerEntry {
  revision: number;
  version: string;
  hash: string;
}

export type Ledger = Record<string, LedgerEntry[]>;

export const LEDGER: string;
export const NEXT: string;
export function hashOf(svg: string): string;
export function readLedger(): Ledger;
export function ledgerText(ledger: Ledger): string;
export function writeLedger(ledger: Ledger): void;
export function updateLedger(ledger: Ledger, hashes: Record<string, string>, options?: { renamed?: Record<string, string>; release?: boolean; version?: string }): Ledger;
export function currentOf(entries: LedgerEntry[]): { revision: number; revisedIn: string };
export function shippedText(ledger: Ledger, version: string): string;
