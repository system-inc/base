// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import { DatabasePageSize } from '@system-inc/base-common/database/DatabaseConstants';
import type { PageRequest } from '@system-inc/base-common/pagination/PageRequest';
import type { PaginationJson } from '@system-inc/base-common/pagination/PaginationJson';
import { buildPagination } from '../../graphql/BuildPagination';
import { OrmPaginationInput } from '../../orm/OrmPaginationInput';

/**
 * The find pagination for an RPC list request: the requested page, or the
 * first page at the default page size.
 */
export function rpcPagination(request: PageRequest): OrmPaginationInput {
    return OrmPaginationInput.from({
        itemsPerPage: request.itemsPerPage ?? DatabasePageSize,
        itemIndex: request.itemIndex,
    });
}

/**
 * The `PaginationJson` for a page a find returned (`{ items, pagination }`),
 * computed by `buildPagination` from the numbers the query ran with, so the
 * page counts from 1 and the cursors are set however the page's own
 * pagination was assembled.
 */
export function paginationJson(page: {
    items: readonly unknown[];
    pagination: {
        itemsPerPage: number;
        itemIndex: number;
        itemsTotal: number;
    };
}): PaginationJson {
    const built = buildPagination({
        itemsPerPage: page.pagination.itemsPerPage,
        itemIndex: page.pagination.itemIndex,
        itemsTotal: page.pagination.itemsTotal,
        itemsReturned: page.items.length,
    });
    return {
        itemIndex: built.itemIndex,
        itemsPerPage: built.itemsPerPage,
        itemsTotal: built.itemsTotal,
        pagesTotal: built.pagesTotal,
        page: built.page,
        itemIndexForNextPage: built.itemIndexForNextPage ?? null,
        itemIndexForPreviousPage: built.itemIndexForPreviousPage ?? null,
    };
}
