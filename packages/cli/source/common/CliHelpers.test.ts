// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { PlatformType } from '@system-inc/base-foundation/configuration/Platform';
import { CliPlatformType, userCwd } from './CliHelpers';

describe('CliPlatformType.getPlatformTypeFromArgumentString', () => {
    it('maps cloudflare to CloudflareWorker', () => {
        expect(
            CliPlatformType.getPlatformTypeFromArgumentString('cloudflare'),
        ).toBe(PlatformType.CloudflareWorker);
    });

    it('maps cloudflare-worker to CloudflareWorker', () => {
        expect(
            CliPlatformType.getPlatformTypeFromArgumentString(
                'cloudflare-worker',
            ),
        ).toBe(PlatformType.CloudflareWorker);
    });

    it('maps node to Node', () => {
        expect(CliPlatformType.getPlatformTypeFromArgumentString('node')).toBe(
            PlatformType.Node,
        );
    });

    it('is case-insensitive', () => {
        // The arg parser lowercases internally so `Node`, `NODE`, and
        // `node` all route to the same target. Important for ergonomic
        // CLI invocations.
        expect(CliPlatformType.getPlatformTypeFromArgumentString('NODE')).toBe(
            PlatformType.Node,
        );
        expect(
            CliPlatformType.getPlatformTypeFromArgumentString('Cloudflare'),
        ).toBe(PlatformType.CloudflareWorker);
    });

    it('throws on an unknown platform string', () => {
        expect(() =>
            CliPlatformType.getPlatformTypeFromArgumentString('bun'),
        ).toThrow(/Unknown platform type: bun/);
    });
});

describe('userCwd', () => {
    let originalInitCwd: string | undefined;
    let originalCwd: string;
    let workspaceRoot: string;
    let packageDirectory: string;
    let workerDirectory: string;

    beforeEach(() => {
        originalInitCwd = process.env.INIT_CWD;
        originalCwd = process.cwd();
        // A workspace root holding one package with a worker inside it, the
        // layout a pnpm or npm workspace gives `npx` and `pnpm --filter`.
        workspaceRoot = fs.mkdtempSync(
            path.join(os.tmpdir(), 'base-user-cwd-'),
        );
        packageDirectory = path.join(workspaceRoot, 'api');
        workerDirectory = path.join(packageDirectory, 'workers', 'api-worker');
        fs.mkdirSync(workerDirectory, { recursive: true });
        // npm and pnpm run a package's scripts with the package as CWD
        process.chdir(packageDirectory);
    });

    afterEach(() => {
        process.chdir(originalCwd);
        fs.rmSync(workspaceRoot, { recursive: true, force: true });
        if (originalInitCwd === undefined) {
            delete process.env.INIT_CWD;
        } else {
            process.env.INIT_CWD = originalInitCwd;
        }
    });

    it('returns INIT_CWD when the user stood inside the package (npx from a worker folder)', () => {
        process.env.INIT_CWD = workerDirectory;
        expect(userCwd()).toBe(workerDirectory);
    });

    it('returns INIT_CWD when it is the package directory itself', () => {
        process.env.INIT_CWD = packageDirectory;
        expect(userCwd()).toBe(packageDirectory);
    });

    it('returns the package directory when INIT_CWD is the workspace root above it', () => {
        // `pnpm --filter ./api run base …` from the workspace root
        process.env.INIT_CWD = workspaceRoot;
        expect(userCwd()).toBe(process.cwd());
    });

    it('returns the package directory when INIT_CWD lies outside it entirely', () => {
        // An INIT_CWD inherited from an outer script started in another project
        const elsewhere = path.join(workspaceRoot, 'www');
        fs.mkdirSync(elsewhere);
        process.env.INIT_CWD = elsewhere;
        expect(userCwd()).toBe(process.cwd());
    });

    it('treats a symlinked spelling of a directory inside the package as inside', () => {
        const link = path.join(workspaceRoot, 'worker-link');
        fs.symlinkSync(workerDirectory, link);
        process.env.INIT_CWD = link;
        expect(userCwd()).toBe(link);
    });

    it('falls back to process.cwd() when INIT_CWD is unset', () => {
        delete process.env.INIT_CWD;
        // process.cwd() can be anything; just verify the equality.
        expect(userCwd()).toBe(process.cwd());
    });

    it('falls back when INIT_CWD is the empty string', () => {
        // Defensive: an empty env var is rendered "" by some shells.
        // Treat it like "not set."
        process.env.INIT_CWD = '';
        expect(userCwd()).toBe(process.cwd());
    });
});
