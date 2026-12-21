// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import { sql, type SQL } from 'drizzle-orm';

import type { OrmDatabaseDialect } from '../OrmDatabaseType';

/**
 * The SQL condition for `startsWith(prefix)` on `column`, per dialect (see
 * `OrmStartsWithFilter`).
 */
export function startsWithCondition(
    column: SQL | unknown,
    prefix: string,
    dialect: OrmDatabaseDialect,
): SQL {
    if (dialect === 'mysql') {
        return sql`${column} LIKE ${likePrefixPattern(prefix)} ESCAPE '!'`;
    }
    const upperBound = prefixUpperBound(prefix);
    return upperBound === undefined
        ? sql`${column} >= ${prefix}`
        : sql`(${column} >= ${prefix} AND ${column} < ${upperBound})`;
}

/**
 * A `LIKE` pattern matching values that start with `prefix`, escaped with
 * `!` so the prefix's own `%`, `_` and `!` match literally.
 */
export function likePrefixPattern(prefix: string): string {
    return prefix.replace(/[!%_]/g, (character) => `!${character}`) + '%';
}

/**
 * The smallest string greater than every string that starts with `prefix`,
 * in code point order (which is UTF-8 byte order, SQLite's default
 * comparison): the prefix with its last character incremented. Undefined
 * when no such string exists (the prefix is empty or ends only in the
 * highest code point), so a lower bound alone selects the matches.
 */
export function prefixUpperBound(prefix: string): string | undefined {
    const codePoints = [...prefix];
    while (codePoints.length > 0) {
        const last = codePoints.pop()!.codePointAt(0)!;
        if (last < 0x10ffff) {
            // Skip the surrogate range: those are not characters.
            const next = last + 1 === 0xd800 ? 0xe000 : last + 1;
            return codePoints.join('') + String.fromCodePoint(next);
        }
    }
    return undefined;
}
