// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import {
    BASE_HEADER_FORWARDED_COUNTRY,
    BASE_HEADER_FORWARDED_IP_ADDRESS,
    CF_HEADER_IP_ADDRESS,
} from '@system-inc/base-common/http/HttpHeaders';
import { BaseSettings } from '../../base/BaseSettings';
import { PlatformType } from '../../configuration/Platform';
import { InjectRequestContext } from '../../request/decorators/RequestContextDecorator';
import { RequestContext } from '../../request/RequestContext';
import { Rpc } from '../../rpc/decorators/Rpc';
import { RpcService } from '../../rpc/decorators/RpcService';
import { BaseWorker } from '../../worker/BaseWorker';
import { BaseExecutionContext } from '../execution-context/BaseExecutionContext';

// A website (`www`) calls this API from its own server over a service
// binding, naming the visitor it calls for; nobody else may.

@RpcService({ visibility: 'public' })
class ForwardedClientService {
    @Rpc()
    async forwardedClientWho(
        @InjectRequestContext() requestContext: RequestContext,
    ): Promise<{ ipAddress: string | null; country: string | null }> {
        return {
            ipAddress: requestContext.ipAddress ?? null,
            country: requestContext.origin.country ?? null,
        };
    }
}

const settings: BaseSettings = {
    name: 'api',
    title: 'API',
    version: '1.0.0',
    modules: [],
    services: [ForwardedClientService],
    router: { forwardedClientWorkers: ['www'] },
};

const forwardedHeaders = {
    [BASE_HEADER_FORWARDED_IP_ADDRESS]: '198.51.100.7',
    [BASE_HEADER_FORWARDED_COUNTRY]: 'NZ',
    [CF_HEADER_IP_ADDRESS]: '203.0.113.1',
};

async function who(
    url: string,
    platform: PlatformType = PlatformType.CloudflareWorker,
): Promise<unknown> {
    const base = BaseWorker.create(settings).getBase({
        PLATFORM: platform,
        ENVIRONMENT: 'Production',
    });
    const response = await base.handleRequest(
        new Request(url, {
            method: 'POST',
            headers: forwardedHeaders,
            body: JSON.stringify({
                id: 'call-1',
                type: 'request',
                procedure: 'forwardedClientWho',
                arguments: [],
                __protocol: 'BaseRPC',
                __version: '1.0',
            }),
        }),
        new BaseExecutionContext(performance.now()),
    );
    return ((await response.json()) as { result: unknown }).result;
}

describe('forwarded client', () => {
    it('takes the visitor from a listed worker calling over a binding', async () => {
        expect(await who('http://www.base-internal/__rpc')).toEqual({
            ipAddress: '198.51.100.7',
            country: 'NZ',
        });
    });

    it('ignores the headers from a bound worker that is not listed', async () => {
        expect(await who('http://reports.base-internal/__rpc')).toEqual({
            ipAddress: '203.0.113.1',
            country: null,
        });
    });

    it('ignores the headers from a public caller', async () => {
        expect(await who('https://api.example.com/__rpc')).toEqual({
            ipAddress: '203.0.113.1',
            country: null,
        });
    });

    it('ignores the headers off Cloudflare, where the host proves nothing', async () => {
        expect(
            await who('http://www.base-internal/__rpc', PlatformType.Node),
        ).toEqual({ ipAddress: null, country: null });
    });
});
