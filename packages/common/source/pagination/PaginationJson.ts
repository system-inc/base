// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import type { StrictJsonInterface } from '../json/StrictJson';

/**
 * Where a page sits in its list, as an RPC response carries it beside the
 * page's items (`{ <items>, pagination }`).
 */
export type PaginationJson = StrictJsonInterface<{
    /**
     * The index of the page's first item.
     */
    itemIndex: number;
    itemsPerPage: number;
    /**
     * Items in the whole list.
     */
    itemsTotal: number;
    pagesTotal: number;
    /**
     * The page's number, counting from 1.
     */
    page: number;
    /**
     * The `itemIndex` to request for the next page, or null on the last.
     */
    itemIndexForNextPage: number | null;
    /**
     * The `itemIndex` to request for the previous page, or null on the
     * first.
     */
    itemIndexForPreviousPage: number | null;
}>;
