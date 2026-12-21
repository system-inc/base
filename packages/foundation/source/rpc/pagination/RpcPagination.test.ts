// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import { DatabasePageSize } from '@system-inc/base-common/database/DatabaseConstants';
import { paginationJson, rpcPagination } from './RpcPagination';

describe('rpcPagination', () => {
    it('reads the requested page', () => {
        const pagination = rpcPagination({ itemsPerPage: 5, itemIndex: 10 });

        expect(pagination.itemsPerPage).toBe(5);
        expect(pagination.itemIndex).toBe(10);
    });

    it('defaults to the first page at the default size', () => {
        const pagination = rpcPagination({});

        expect(pagination.itemsPerPage).toBe(DatabasePageSize);
        expect(pagination.itemIndex).toBeUndefined();
    });
});

describe('paginationJson', () => {
    it('describes a first page with more to come', () => {
        expect(
            paginationJson({
                items: new Array(10).fill(null),
                pagination: { itemsPerPage: 10, itemIndex: 0, itemsTotal: 25 },
            }),
        ).toEqual({
            itemIndex: 0,
            itemsPerPage: 10,
            itemsTotal: 25,
            pagesTotal: 3,
            page: 1,
            itemIndexForNextPage: 10,
            itemIndexForPreviousPage: null,
        });
    });

    it('describes a short last page', () => {
        expect(
            paginationJson({
                items: new Array(5).fill(null),
                pagination: { itemsPerPage: 10, itemIndex: 20, itemsTotal: 25 },
            }),
        ).toMatchObject({
            page: 3,
            itemIndexForNextPage: null,
            itemIndexForPreviousPage: 10,
        });
    });

    it('describes an empty list as one page with no neighbors', () => {
        expect(
            paginationJson({
                items: new Array(0).fill(null),
                pagination: { itemsPerPage: 10, itemIndex: 0, itemsTotal: 0 },
            }),
        ).toMatchObject({
            pagesTotal: 0,
            page: 1,
            itemIndexForNextPage: null,
            itemIndexForPreviousPage: null,
        });
    });
});
