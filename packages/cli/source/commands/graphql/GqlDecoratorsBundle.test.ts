// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import * as path from 'path';
import { build } from 'esbuild';

/**
 * A worker that declares GraphQL types but runs no GraphQL server must not
 * bundle `graphql`: the Gql decorators only record metadata, and the scalars
 * are stand-ins that `gqlScalarsMap` resolves when a schema is built. This
 * bundles a class using each of them, the way a worker build would, and
 * checks that no `graphql` code reaches the output.
 */
const entry = `
import { GqlField } from '@system-inc/base-foundation/graphql/decorators/GqlField';
import { GqlInputType } from '@system-inc/base-foundation/graphql/decorators/GqlInputType';
import { GqlInterfaceType } from '@system-inc/base-foundation/graphql/decorators/GqlInterfaceType';
import { GqlObjectType } from '@system-inc/base-foundation/graphql/decorators/GqlObjectType';
import { GqlArgument } from '@system-inc/base-foundation/graphql/decorators/GqlArgument';
import { GqlFieldResolver } from '@system-inc/base-foundation/graphql/decorators/GqlFieldResolver';
import { GqlMutation } from '@system-inc/base-foundation/graphql/decorators/GqlMutation';
import { GqlQuery } from '@system-inc/base-foundation/graphql/decorators/GqlQuery';
import { GqlResolver } from '@system-inc/base-foundation/graphql/decorators/GqlResolver';
import { GqlRootObject } from '@system-inc/base-foundation/graphql/decorators/GqlRootObject';
import { GqlBigInteger } from '@system-inc/base-foundation/graphql/types/GqlBigInteger';
import { graphQLCreateUnionType } from '@system-inc/base-foundation/graphql/types/GqlCreateUnionType';
import { GqlInteger } from '@system-inc/base-foundation/graphql/types/GqlInteger';
import { GqlJson } from '@system-inc/base-foundation/graphql/types/GqlJson';
import { GqlJsonObject } from '@system-inc/base-foundation/graphql/types/GqlJsonObject';
import { gqlRegisterEnumType } from '@system-inc/base-foundation/graphql/types/GqlRegisterEnumType';

enum Shade { Light = 'Light', Dark = 'Dark' }
gqlRegisterEnumType(Shade, { name: 'Shade' });

@GqlInterfaceType()
abstract class Node {
    @GqlField(() => String) id: string;
}

@GqlObjectType({ implements: Node })
class Thing extends Node {
    @GqlField(() => GqlInteger) count: number;
    @GqlField(() => GqlBigInteger) total: bigint;
    @GqlField(() => GqlJson) value: unknown;
    @GqlField(() => GqlJsonObject) data: object;
    @GqlField(() => Shade) shade: Shade;
}

@GqlObjectType()
class Other {
    @GqlField(() => String) name: string;
}

const Either = graphQLCreateUnionType({ name: 'Either', types: () => [Thing, Other] as const });

@GqlInputType()
class ThingInput {
    @GqlField(() => GqlInteger) count: number;
}

@GqlResolver(() => Thing)
class ThingResolver {
    @GqlQuery(() => Thing) thing(@GqlArgument('id') id: string): Thing { return new Thing(); }
    @GqlMutation(() => Either) save(@GqlArgument('input', () => ThingInput) input: ThingInput): Thing { return new Thing(); }
    @GqlFieldResolver(() => String) label(@GqlRootObject() thing: Thing): string { return thing.id; }
}

export { ThingResolver };
`;

describe('Gql decorators in a worker bundle', () => {
    it('declare types without bundling graphql', async () => {
        const result = await build({
            stdin: {
                contents: entry,
                loader: 'ts',
                resolveDir: path.resolve(__dirname),
            },
            bundle: true,
            write: false,
            minify: true,
            format: 'esm',
            platform: 'neutral',
            mainFields: ['module', 'main'],
            conditions: ['workerd', 'worker', 'browser'],
            metafile: true,
            logLevel: 'silent',
            tsconfigRaw: {
                compilerOptions: {
                    experimentalDecorators: true,
                    emitDecoratorMetadata: true,
                },
            },
        });

        const output = Object.values(result.metafile.outputs)[0]!;
        const graphqlInOutput = Object.entries(output.inputs)
            .filter(
                ([file, input]) =>
                    input.bytesInOutput > 0 &&
                    /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?(?:graphql|graphql-scalars|graphql-type-json)\//.test(
                        file,
                    ),
            )
            .map(([file]) => file);

        expect(graphqlInOutput).toEqual([]);
    }, 30_000);
});
