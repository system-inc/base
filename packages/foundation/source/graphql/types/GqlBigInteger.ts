// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

/**
 * The `BigInt` scalar from `graphql-scalars`, for integers beyond 32 bits.
 *
 * A stand-in class, not the scalar itself: `gqlScalarsMap` maps it to the
 * scalar when a schema is built, so declaring a field with it does not load
 * `graphql`. Use it only as a field or argument type.
 */
export class GqlBigInteger {
    private constructor() {}
}
