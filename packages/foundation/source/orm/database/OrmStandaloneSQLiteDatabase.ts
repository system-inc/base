// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import Database from 'better-sqlite3';

import { DefaultConfigurationKey } from '@system-inc/base-common/configuration/NamedConfiguration';
import { OrmConfiguration } from '../../configuration/BaseConfiguration';
import { OrmEntityClass } from '../entity/OrmEntityClass';
import { OrmSchemaBuilderDrizzleSQLite } from '../schema/drizzle/OrmSchemaBuilderDrizzleSQLite';
import { BetterSQLiteAdapter } from './adapter/drizzle/sqlite/BetterSQLiteAdapter';
import { BetterSQLiteProvider } from './adapter/drizzle/sqlite/BetterSQLiteProvider';
import { OrmDatabaseImpl } from './internal/OrmDatabaseImpl';
import { ormStandaloneTableMetadata } from './internal/OrmStandaloneTables';
import { OrmDatabase } from './OrmDatabase';

/**
 * Creates an {@link OrmDatabase} for a SQLite file outside of a worker's
 * dependency-injection container: the SQLite counterpart of
 * `ormCreatePlanetScaleDatabase`. Its main use is integration tests against a
 * locally running worker, which read and write the worker's local D1
 * database — the sqlite file wrangler keeps on disk — directly (see
 * `test/IntegrationTestClient.getOrmDatabase`). Workers should always resolve
 * their databases through DI (`@InjectDatabase`) instead.
 *
 * Kept apart from `OrmStandaloneDatabase` so that loading either driver never
 * requires the other: `better-sqlite3` and `@planetscale/database` are both
 * optional peers.
 */
export function ormCreateSQLiteFileDatabase(options: {
    filePath: string;
    entities: OrmEntityClass[];
    databaseName?: string;
    logging?: boolean;
}): OrmDatabase {
    const metadata = ormStandaloneTableMetadata(options.entities);
    const schema = new OrmSchemaBuilderDrizzleSQLite().createSchema(metadata);
    // The worker holds the same file open; wait out its write locks rather
    // than failing with SQLITE_BUSY.
    const sqliteDb = new Database(options.filePath, { timeout: 5000 });
    const adapter = new BetterSQLiteAdapter(sqliteDb, schema, {
        logging: options.logging,
    });
    const configuration: OrmConfiguration = {
        databaseName: options.databaseName ?? DefaultConfigurationKey,
        entities: options.entities,
        externalEntities: [],
        databaseType: { dialect: 'sqlite', driver: 'better-sqlite' },
        adapterType: 'drizzle',
        adapter: BetterSQLiteProvider,
        filePath: options.filePath,
    };
    return new OrmDatabaseImpl(configuration, adapter);
}
