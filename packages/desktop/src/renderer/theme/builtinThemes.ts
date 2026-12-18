/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Theme } from '@/common/theme/types';
import { LIGHT_THEME_ID, DARK_THEME_ID } from '@/common/theme/constants';
import { defaultThemeCover } from '@renderer/pages/settings/AppearanceSettings/themeCovers';
// `?url` resolves to the hashed asset URL at build time; the CSS text is
// fetched lazily so builtin users don't pay for the theme in their bundle.
import penThemeCssUrl from '@renderer/theme/penTheme.css?url';

const T0 = 0;

// Only the official themes ship built in: Light, Dark, Pen (执笔 — taupe light
// skin ported from the WorkBuddy palette), and "follow system" (the System
// sentinel is resolved to Light/Dark in resolveActiveTheme, not listed here).
// The former decorative community skins were deprecated and removed; a persisted
// activeId that still points at one resolves to Light via resolveActiveTheme.
export const BUILTIN_THEMES: Theme[] = [
  {
    id: LIGHT_THEME_ID,
    name: 'Light',
    appearance: 'light',
    cover: defaultThemeCover,
    builtin: true,
    created_at: T0,
    updated_at: T0,
  },
  { id: DARK_THEME_ID, name: 'Dark', appearance: 'dark', builtin: true, created_at: T0, updated_at: T0 },
  {
    id: 'pen',
    name: '执笔',
    appearance: 'light',
    cover: defaultThemeCover,
    css: undefined, // filled in lazily by loadBuiltinThemeCss — see below
    builtin: true,
    created_at: T0,
    updated_at: T0,
  },
];

export const BUILTIN_THEME_IDS = new Set(BUILTIN_THEMES.map((t) => t.id));

/** The builtin id of the Pen (执笔) theme. */
export const PEN_THEME_ID = 'pen';

const lazyCssUrls: Record<string, string> = { [PEN_THEME_ID]: penThemeCssUrl };

const builtinCssCache = new Map<string, string>();

/**
 * Attach lazily-loaded CSS to builtin themes that declare one.
 *
 * `setActiveTheme` resolves whatever it is given from `BUILTIN_THEMES` without
 * special-casing, so the text must already be on the theme object by then.
 * Inlining it at module scope would bundle every builtin's CSS for every user;
 * fetching on demand keeps the entry cost at one small request for the theme
 * actually selected. After the first load the css stays attached, so any
 * re-resolution (reconnect, other surfaces) hits the in-memory copy.
 *
 * Safe to call before every selection: a theme whose css is already present is
 * skipped, and a failed fetch leaves the theme usable without its skin (the
 * baseline Light palette still applies) rather than breaking selection.
 */
export async function loadBuiltinThemeCss(): Promise<void> {
  await Promise.all(
    BUILTIN_THEMES.filter((t) => t.css == null && lazyCssUrls[t.id] != null).map(async (t) => {
      const cached = builtinCssCache.get(t.id);
      if (cached != null) {
        t.css = cached;
        return;
      }
      try {
        const response = await fetch(lazyCssUrls[t.id]!);
        const text = await response.text();
        builtinCssCache.set(t.id, text);
        t.css = text;
      } catch {
        // Leave css unset — the theme still applies with baseline tokens.
      }
    })
  );
}
