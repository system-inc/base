// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import type { RpcImplementation } from './RpcImplementation';

// RpcImplementation is checked by the compiler, so these classes are the
// test: each `implements` either holds or carries a `@ts-expect-error` that
// fails the build if it starts to hold. ts-jest type-checks this file.

interface NotesRpc {
    getNote(request: { id: string }): Promise<{ id: string; text: string }>;
    listNotes(): Promise<string[]>;
}

interface Caller {
    accountId: string;
}

// A validated input class may carry more than the contract's request shape.
class NoteRequestInput {
    id: string;
    parsedAt: Date;
}

// Injected parameters follow the contract's, required, with their own types.
export class NotesService implements RpcImplementation<NotesRpc> {
    async getNote(
        request: NoteRequestInput,
        caller: Caller,
    ): Promise<{ id: string; text: string }> {
        return { id: request.id, text: caller.accountId };
    }

    async listNotes(caller: Caller): Promise<string[]> {
        return [caller.accountId];
    }
}

export class WrongResult implements RpcImplementation<NotesRpc> {
    async getNote(
        request: NoteRequestInput,
    ): Promise<{ id: string; text: string }> {
        return { id: request.id, text: '' };
    }

    // @ts-expect-error the result must be what the contract returns.
    async listNotes(): Promise<number[]> {
        return [];
    }
}

export class WrongRequest implements RpcImplementation<NotesRpc> {
    // @ts-expect-error the contract's parameters come first, in its types.
    async getNote(caller: number): Promise<{ id: string; text: string }> {
        return { id: String(caller), text: '' };
    }

    async listNotes(): Promise<string[]> {
        return [];
    }
}

// @ts-expect-error every procedure in the contract must be implemented.
export class MissingProcedure implements RpcImplementation<NotesRpc> {
    async listNotes(): Promise<string[]> {
        return [];
    }
}

describe('RpcImplementation', () => {
    it('is checked at compile time', async () => {
        const service = new NotesService();
        expect(await service.listNotes({ accountId: 'a' })).toEqual(['a']);
    });
});
