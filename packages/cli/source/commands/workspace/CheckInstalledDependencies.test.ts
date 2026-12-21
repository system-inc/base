// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { checkInstalledDependencies } from './CheckInstalledDependencies';

/**
 * A workspace that declares `left-pad@^1.3.0`, whose lockfile pins 1.3.0,
 * with `installedVersion` installed. `npmInstalled` writes the hidden
 * lockfile npm leaves in `node_modules` after every install.
 */
function workspace(options: {
    installedVersion: string;
    npmInstalled: boolean;
}): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'base-deps-'));
    const write = (file: string, value: unknown) => {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        fs.writeFileSync(path.join(root, file), JSON.stringify(value));
    };
    write('package.json', { dependencies: { 'left-pad': '^1.3.0' } });
    write('package-lock.json', {
        lockfileVersion: 3,
        packages: {
            '': { dependencies: { 'left-pad': '^1.3.0' } },
            'node_modules/left-pad': { version: '1.3.0' },
        },
    });
    write('node_modules/left-pad/package.json', {
        name: 'left-pad',
        version: options.installedVersion,
    });
    if (options.npmInstalled) {
        write('node_modules/.package-lock.json', { lockfileVersion: 3 });
    }
    return root;
}

describe('checkInstalledDependencies', () => {
    let exit: jest.SpyInstance;

    beforeEach(() => {
        exit = jest.spyOn(process, 'exit').mockImplementation((() => {
            throw new Error('exited');
        }) as never);
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
        jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('passes an npm install that matches its lockfile', () => {
        checkInstalledDependencies(
            workspace({ installedVersion: '1.3.0', npmInstalled: true }),
        );

        expect(exit).not.toHaveBeenCalled();
    });

    it('fails an npm install that drifted from its lockfile', () => {
        expect(() =>
            checkInstalledDependencies(
                workspace({ installedVersion: '1.2.0', npmInstalled: true }),
            ),
        ).toThrow('exited');
        expect(exit).toHaveBeenCalledWith(1);
    });

    it('skips node_modules another package manager installed', () => {
        checkInstalledDependencies(
            workspace({ installedVersion: '1.2.0', npmInstalled: false }),
        );

        expect(exit).not.toHaveBeenCalled();
        expect(console.warn).toHaveBeenCalledWith(
            expect.stringContaining('was not installed by npm'),
        );
    });
});
