// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

/**
 * The `JSON` scalar from `graphql-type-json`: any JSON value.
 *
 * A stand-in class, not the scalar itself: `gqlScalarsMap` maps it to the
 * scalar when a schema is built, so declaring a field with it does not load
 * `graphql`. Use it only as a field or argument type.
 */
export class GqlJson {
    private constructor() {}
}
