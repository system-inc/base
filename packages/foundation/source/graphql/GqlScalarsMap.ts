// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import type { ScalarsTypeMap } from '@system-inc/type-graphql/schema/build-context';
import { GraphQLInt } from 'graphql';
import { GraphQLBigInt } from 'graphql-scalars';
import { GraphQLJSON, GraphQLJSONObject } from 'graphql-type-json';

import { GqlBigInteger } from './types/GqlBigInteger';
import { GqlInteger } from './types/GqlInteger';
import { GqlJson } from './types/GqlJson';
import { GqlJsonObject } from './types/GqlJsonObject';

/**
 * Maps Base's stand-in scalar classes (`GqlInteger`, `GqlJson`, …) to the
 * GraphQL scalars they name. Pass it as `scalarsMap` to every type-graphql
 * `buildSchema` call; only code that builds a schema imports this file, so
 * a worker without a GraphQL server never loads the scalars.
 */
export const gqlScalarsMap: ScalarsTypeMap[] = [
    { type: GqlInteger, scalar: GraphQLInt },
    { type: GqlBigInteger, scalar: GraphQLBigInt },
    { type: GqlJson, scalar: GraphQLJSON },
    { type: GqlJsonObject, scalar: GraphQLJSONObject },
];
