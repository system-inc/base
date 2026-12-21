// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import type { StrictJsonInterface } from '../json/StrictJson';

/**
 * Which page of a list to return: how many items, from which index. A list
 * request in an RPC contract extends it
 * (`StrictJsonInterface<PageRequest & { … }>`). Omitted, the server uses its
 * default page size and starts at the first item; it clamps the size to its
 * maximum.
 */
export type PageRequest = StrictJsonInterface<{
    itemsPerPage?: number;
    itemIndex?: number;
}>;
