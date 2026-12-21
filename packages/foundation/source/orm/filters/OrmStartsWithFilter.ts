// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

/**
 * Prefix filter: the column's value starts with `prefix`, taken literally
 * (`%` and `_` are ordinary characters), however long the prefix is.
 *
 * Prefer it to `like('…%')` for a prefix. Each dialect renders it so it
 * compares the way that dialect's `=` does on the column, and can use an
 * index: SQLite as a range (`col >= prefix AND col < next`), with no `LIKE`,
 * whose patterns D1 caps at 50 bytes; MySQL as `LIKE` with the prefix
 * escaped.
 */
export interface OrmStartsWithFilter {
    type: 'startsWith';
    prefix: string;
}

export function startsWith(prefix: string): OrmStartsWithFilter {
    return { type: 'startsWith', prefix };
}
