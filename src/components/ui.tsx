// GeneticLab — interactive genetics lab
// Copyright (C) 2026 GeneticLab contributors
// SPDX-License-Identifier: AGPL-3.0-only

import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** UI-примитивы (не биология — чистый UI-слой). */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function IconButton({
  bordered = false,
  className = '',
  ...props
}: ButtonProps & { bordered?: boolean }) {
  const base = bordered
    ? 'rounded-md border border-slate-300 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800'
    : 'rounded-md p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';
  return <button type="button" className={`${base} ${className}`} {...props} />;
}

export function GhostButton({ className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`rounded-md px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 ${className}`}
      {...props}
    />
  );
}

export function PrimaryButton({
  tone = 'sky',
  size = 'md',
  className = '',
  ...props
}: ButtonProps & {
  tone?: 'sky' | 'emerald' | 'amber' | 'red' | 'violet';
  size?: 'sm' | 'md';
}) {
  const tones = {
    sky: 'bg-sky-600 hover:bg-sky-500',
    emerald: 'bg-emerald-600 hover:bg-emerald-500',
    amber: 'bg-amber-700 hover:bg-amber-600',
    red: 'bg-red-800 hover:bg-red-700',
    violet: 'bg-violet-600 hover:bg-violet-500',
  } as const;
  const sizes = { sm: 'px-2 py-1 text-xs', md: 'px-3 py-1.5 text-sm' } as const;
  return (
    <button
      type="button"
      className={`rounded-md font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 ${tones[tone]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

export function SecondaryButton({
  size = 'md',
  className = '',
  ...props
}: ButtonProps & { size?: 'sm' | 'md' }) {
  const sizes = { sm: 'px-2 py-1 text-xs', md: 'px-3 py-1.5 text-sm' } as const;
  return (
    <button
      type="button"
      className={`rounded-md bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

export function ChipButton({
  tone = 'red',
  className = '',
  ...props
}: ButtonProps & { tone?: 'red' | 'amber' | 'sky' }) {
  const tones = {
    red: 'hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-900/40 dark:hover:text-red-300',
    amber:
      'hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-amber-900/40 dark:hover:text-amber-300',
    sky: 'hover:bg-sky-100 hover:text-sky-700 dark:hover:bg-sky-900/40 dark:hover:text-sky-300',
  } as const;
  return (
    <button
      type="button"
      className={`shrink-0 rounded-md px-1.5 py-0.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 ${tones[tone]} ${className}`}
      {...props}
    />
  );
}
