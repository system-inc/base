// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import type { PageRequest } from '@system-inc/base-common/pagination/PageRequest';
import { SerializableField } from '../../serialization/decorators/SerializableField';
import { SerializableObject } from '../../serialization/decorators/SerializableObject';
import { VerifyIsInt } from '../../validation/decorators/VerifyIsInt';
import { VerifyIsOptional } from '../../validation/decorators/VerifyIsOptional';
import { VerifyMin } from '../../validation/decorators/VerifyMin';

/**
 * A validated `PageRequest`, for an RPC list request's input class to
 * extend. Pass it to `rpcPagination` for the find.
 */
@SerializableObject()
export class PageRequestInput implements PageRequest {
    @VerifyIsOptional()
    @VerifyIsInt()
    @VerifyMin(1)
    @SerializableField(() => Number, { optional: true })
    readonly itemsPerPage?: number;

    @VerifyIsOptional()
    @VerifyIsInt()
    @VerifyMin(0)
    @SerializableField(() => Number, { optional: true })
    readonly itemIndex?: number;
}
