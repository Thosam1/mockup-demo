'use client';
import { createContext, useContext, type Dispatch } from 'react';
import type { Client, ClientId, Lang, Text } from '@/lib/data';
import type { Action, State } from '@/lib/state';

export type Ctx = {
  s: State;
  dispatch: Dispatch<Action>;
  lang: Lang;
  /** Inline text: German first, English second. */
  x: (de: string, en: string) => string;
  /** Text from the data file. */
  l: (t: Text) => string;
  client: Client;
  setClient: (id: ClientId) => void;
};

export const DemoContext = createContext<Ctx | null>(null);

export function useDemo() {
  const c = useContext(DemoContext);
  if (!c) throw new Error('useDemo outside DemoContext');
  return c;
}

const two = (n: number) => String(n).padStart(2, '0');
/** "DD.MM.YYYY HH:MM" */
export function now() {
  const d = new Date();
  return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
}
