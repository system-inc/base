// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import Database from 'better-sqlite3';
import { AnySQLiteTable } from 'drizzle-orm/sqlite-core';

import { OrmConfiguration } from '../../../../configuration/BaseConfiguration';
import { OrmColumn } from '../../../decorators/OrmColumn';
import { OrmPrimaryAutoColumn } from '../../../decorators/OrmPrimaryAutoColumn';
import { OrmTable } from '../../../decorators/OrmTable';
import { OrmTrackingEntity } from '../../../entity/OrmTrackingEntity';
import { equals } from '../../../filters/OrmEqualsFilter';
import { or } from '../../../filters/OrmOrFilter';
import { startsWith } from '../../../filters/OrmStartsWithFilter';
import { ormRequireTable } from '../../../metadata/OrmSchemaRegistry';
import { OrmSchemaBuilderDrizzleSQLite } from '../../../schema/drizzle/OrmSchemaBuilderDrizzleSQLite';
import { OrmDatabaseImpl } from '../../internal/OrmDatabaseImpl';
import { BetterSQLiteAdapter } from './sqlite/BetterSQLiteAdapter';
import { likePrefixPattern, prefixUpperBound } from './StartsWithCondition';

@OrmTable('swf_file')
class SwfFile extends OrmTrackingEntity {
    @OrmPrimaryAutoColumn('uuid')
    declare id: string;

    @OrmColumn({ kind: 'varchar', length: 512 })
    declare path: string;
}

// Past D1's 50-byte LIKE pattern limit, which `like('…%')` hit.
const longFolder = '/' + 'a-folder-name-long-enough-to-matter/'.repeat(3);

const paths = [
    '/my_files',
    '/my_files/report.pdf',
    '/myXfiles/other.pdf',
    '/My_files/upper.pdf',
    '/100%/done.txt',
    '/1000/done.txt',
    '/café/menu.txt',
    '/cafe/menu.txt',
    `${longFolder}deep.txt`,
    `${longFolder.slice(0, -1)}-sibling/deep.txt`,
];

function createSqliteDatabase(): {
    database: OrmDatabaseImpl;
    dispose: () => void;
} {
    const sqlite = new Database(':memory:');
    sqlite.exec(`CREATE TABLE swf_file (id TEXT PRIMARY KEY, path TEXT NOT NULL);`);
    const insert = sqlite.prepare('INSERT INTO swf_file (id, path) VALUES (?, ?)');
    paths.forEach((path, index) => insert.run(`f${index}`, path));

    const schema = new OrmSchemaBuilderDrizzleSQLite().createSchema([
        ormRequireTable(SwfFile),
    ]);
    const adapter = new BetterSQLiteAdapter(
        sqlite,
        schema as Record<string, AnySQLiteTable>,
        { logging: false },
    );
    const configuration = {
        databaseName: '@default',
        entities: [SwfFile],
        adapterType: 'drizzle',
        databaseType: { dialect: 'sqlite', driver: 'better-sqlite' },
    } as unknown as OrmConfiguration;
    return {
        database: new OrmDatabaseImpl(configuration, adapter),
        dispose: () => sqlite.close(),
    };
}

describe('startsWith on SQLite', () => {
    let database: OrmDatabaseImpl;
    let dispose: () => void;

    beforeEach(() => {
        ({ database, dispose } = createSqliteDatabase());
    });
    afterEach(() => dispose());

    async function pathsStartingWith(prefix: string): Promise<string[]> {
        const files = await database
            .getRepository(SwfFile)
            .find({ where: { path: startsWith(prefix) } });
        return files.map((file) => file.path).sort();
    }

    it('takes _ and % literally, and compares case as = does', async () => {
        expect(await pathsStartingWith('/my_files/')).toEqual([
            '/my_files/report.pdf',
        ]);
        expect(await pathsStartingWith('/100%')).toEqual(['/100%/done.txt']);
    });

    it('matches a prefix longer than a LIKE pattern may be', async () => {
        expect(await pathsStartingWith(longFolder)).toEqual([
            `${longFolder}deep.txt`,
        ]);
    });

    it('matches characters beyond ASCII', async () => {
        expect(await pathsStartingWith('/café/')).toEqual(['/café/menu.txt']);
    });

    it('combines with equality for a folder and everything under it', async () => {
        const files = await database.getRepository(SwfFile).find({
            where: { path: or(equals('/my_files'), startsWith('/my_files/')) },
        });
        expect(files.map((file) => file.path).sort()).toEqual([
            '/my_files',
            '/my_files/report.pdf',
        ]);
    });

    it('matches everything for an empty prefix', async () => {
        expect(await pathsStartingWith('')).toHaveLength(paths.length);
    });
});

describe('prefixUpperBound', () => {
    it('increments the last character', () => {
        expect(prefixUpperBound('/docs/')).toBe('/docs0');
        expect(prefixUpperBound('abz')).toBe('ab{');
    });

    it('skips the surrogate range and past the highest code point', () => {
        expect(prefixUpperBound('a\ud7ff')).toBe('a\ue000');
        expect(prefixUpperBound('a\u{10ffff}')).toBe('b');
        expect(prefixUpperBound('\u{10ffff}')).toBeUndefined();
        expect(prefixUpperBound('')).toBeUndefined();
    });
});

describe('likePrefixPattern', () => {
    it('escapes the prefix and appends the wildcard', () => {
        expect(likePrefixPattern('/my_files/100%!')).toBe(
            '/my!_files/100!%!!%',
        );
    });
});
