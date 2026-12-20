// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import * as path from 'node:path';
import { Arguments } from 'yargs';

import { miniflareD1SqlitePath } from '../cloudflare/MiniflareState';
import { BaseWorkerProject, resolvePersistTo } from './BaseWorkerProject';
import { WranglerToml } from './WranglerToml';

/**
 * Where wrangler keeps a worker's local D1 database on disk.
 */
export interface LocalD1Database {
    /**
     * The `database_name` wrangler.toml gives the binding.
     */
    databaseName: string;

    /**
     * Absolute path to the sqlite file. It exists once the worker has run
     * locally (`base develop`) or had migrations applied
     * (`base orm migration:run --local`).
     */
    sqlitePath: string;
}

/**
 * Locates the sqlite file wrangler persists for a worker's D1 binding:
 * `database_id` from wrangler.toml, hashed to miniflare's filename, under the
 * shared `persistTo` root (or the worker's own `.wrangler/state`). Throws when
 * wrangler.toml declares no such binding for the environment.
 */
export function localD1Database(
    args: Arguments,
    workerProject: BaseWorkerProject,
    environment: string,
    binding: string,
): LocalD1Database {
    const d1Database = WranglerToml.findD1Database(
        workerProject,
        environment,
        binding,
    );
    const persistTo = resolvePersistTo(args, workerProject.workerFolder);
    const stateRoot = persistTo
        ? path.join(persistTo, 'v3')
        : path.join(workerProject.workerFolder, '.wrangler', 'state', 'v3');
    return {
        databaseName: d1Database.database_name,
        sqlitePath: miniflareD1SqlitePath(stateRoot, d1Database.database_id),
    };
}
