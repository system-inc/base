// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import {
    collectSettingsImports,
    discoverComposedWorkerFolders,
    discoverModuleIntegrationTests,
} from './ModuleTestDiscovery';

/**
 * A workspace where one worker's settings are built from another's:
 *
 *   modules/alpha/AlphaModule.ts                 (with an integration test)
 *   modules/beta/BetaModule.ts                   (with an integration test)
 *   workers/base-worker/settings.ts              imports Alpha, Beta and ./services
 *   workers/base-worker/services.ts              imports Unrelated: not a settings file
 *   workers/local-worker/settings.ts             imports base-worker's settings
 */
function createWorkspace(): string {
    const root = fs.realpathSync(
        fs.mkdtempSync(path.join(os.tmpdir(), 'base-cli-discovery-')),
    );
    const write = (relativePath: string, content: string) => {
        const file = path.join(root, relativePath);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, content);
    };
    write('modules/alpha/AlphaModule.ts', 'export const Alpha = {};\n');
    write('modules/alpha/test/Alpha.integration.test.ts', '');
    write('modules/beta/BetaModule.ts', 'export const Beta = {};\n');
    write('modules/beta/test/Beta.integration.test.ts', '');
    write(
        'workers/base-worker/settings.ts',
        "import { Alpha } from '../../modules/alpha/AlphaModule';\n" +
            "import { Beta } from '../../modules/beta/BetaModule';\n" +
            "import { Services } from './services';\n" +
            'export const BaseWorkerSettings = { modules: [Alpha, Beta] };\n',
    );
    write(
        'workers/base-worker/services.ts',
        "import { Unrelated } from '../../modules/unrelated/UnrelatedModule';\n" +
            'export const Services = [];\n',
    );
    write(
        'workers/local-worker/settings.ts',
        "import { BaseWorkerSettings } from '../base-worker/settings';\n" +
            'export const LocalSettings = { ...BaseWorkerSettings };\n',
    );
    return root;
}

describe('ModuleTestDiscovery', () => {
    let root: string;
    let localSettings: string;

    beforeEach(() => {
        root = createWorkspace();
        localSettings = path.join(root, 'workers/local-worker/settings.ts');
    });

    afterEach(() => {
        fs.rmSync(root, { recursive: true, force: true });
    });

    test('collects the imports of settings files it is built from, each with its own directory', () => {
        const { imports, files } = collectSettingsImports(localSettings);

        expect(imports.get('Alpha')).toEqual({
            importPath: '../../modules/alpha/AlphaModule',
            fromDir: path.join(root, 'workers/base-worker'),
        });
        expect(imports.get('Beta')?.fromDir).toBe(
            path.join(root, 'workers/base-worker'),
        );
        // Only settings files are followed, not services.ts.
        expect(imports.has('Unrelated')).toBe(false);
        expect(files).toEqual([
            localSettings,
            path.join(root, 'workers/base-worker/settings.ts'),
        ]);
    });

    test('finds the integration tests of modules imported where the settings are built', () => {
        const patterns = discoverModuleIntegrationTests(localSettings, [
            'Alpha',
            'Beta',
        ]);

        expect(patterns).toEqual([
            `${path.join(root, 'modules/alpha')}/**/*.integration.test.ts`,
            `${path.join(root, 'modules/beta')}/**/*.integration.test.ts`,
        ]);
    });

    test('names the other workers whose settings a worker is built from', () => {
        expect(discoverComposedWorkerFolders(localSettings)).toEqual([
            path.join(root, 'workers/base-worker'),
        ]);
        expect(
            discoverComposedWorkerFolders(
                path.join(root, 'workers/base-worker/settings.ts'),
            ),
        ).toEqual([]);
    });
});
