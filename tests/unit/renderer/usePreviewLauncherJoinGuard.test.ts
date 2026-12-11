/**
 * @license
 * Copyright 2025 AionUi (aionui.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import { isAbsoluteMessageFilePath } from '@/renderer/pages/conversation/Messages/components/fileMarker';

/**
 * The absolute-path predicate guarding `usePreviewLauncher`'s workspace join.
 *
 * The launcher itself is not mounted here: the property under test is the
 * decision rule — "may this reported path be joined onto the workspace?" —
 * which is exactly `isAbsoluteMessageFilePath`. A true absolute path from a
 * tool card (agent writing outside the workspace) must NOT be joined, or the
 * tab's fileRef becomes `workspace + absolute` and every later re-read 404s
 * (LIVE-observed as `D:/projectFile/TA/E:/Obsidian Vault/x.md`).
 */
describe('usePreviewLauncher workspace join guard', () => {
  it('Windows drive-absolute paths are not joinable', () => {
    expect(isAbsoluteMessageFilePath('E:/Obsidian Vault/AI/x.md')).toBe(true);
    expect(isAbsoluteMessageFilePath('E:\\Obsidian Vault\\AI\\x.md')).toBe(true);
  });

  it('Windows UNC paths are not joinable', () => {
    expect(isAbsoluteMessageFilePath('\\\\server\\share\\file.md')).toBe(true);
  });

  it('POSIX-absolute paths are not joinable', () => {
    expect(isAbsoluteMessageFilePath('/Users/me/notes.md')).toBe(true);
    expect(isAbsoluteMessageFilePath('/home/me/notes.md')).toBe(true);
  });

  it('workspace-relative paths remain joinable', () => {
    expect(isAbsoluteMessageFilePath('src/index.ts')).toBe(false);
    expect(isAbsoluteMessageFilePath('./docs/readme.md')).toBe(false);
    expect(isAbsoluteMessageFilePath('..\\shared\\lib.ts')).toBe(false);
  });

  it('empty path is never joinable (no join happens either way)', () => {
    expect(isAbsoluteMessageFilePath('')).toBe(false);
  });
});
