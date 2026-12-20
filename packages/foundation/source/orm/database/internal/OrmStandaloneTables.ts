// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import { OrmEntityClass } from '../../entity/OrmEntityClass';
import { ormGetTable } from '../../metadata/OrmSchemaRegistry';
import { OrmTableMetadata } from '../../metadata/OrmTableMetadata';

/**
 * The table metadata of an explicit entity list, for the standalone
 * databases (`ormCreatePlanetScaleDatabase`, `ormCreateSQLiteFileDatabase`).
 * Throws for a class that is not an `@OrmTable`.
 */
export function ormStandaloneTableMetadata(
    entities: OrmEntityClass[],
): OrmTableMetadata[] {
    return entities.map((entity) => {
        const tableMetadata = ormGetTable(entity);
        if (!tableMetadata) {
            throw new Error(
                `Entity ${entity.name} is not registered as an @OrmTable.`,
            );
        }
        return tableMetadata;
    });
}
