// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

import { NamedConfiguration } from '@system-inc/base-common/configuration/NamedConfiguration';

export type AllowedOrigin =
    | boolean
    | string
    | string[]
    | RegExp
    | ((origin: string) => string | void);

export interface RouterCorsSettings {
    /**
     * Allow preflight requests.
     */
    readonly preflight?: boolean;

    /**
     * The allowed origins.
     */
    readonly allowedOrigins?: NamedConfiguration<AllowedOrigin>;

    /**
     * The allowed methods.
     */
    readonly allowedMethods?: string[];

    /**
     * The allowed headers.
     */
    readonly allowedHeaders?: string[];

    /**
     * The exposed headers.
     */
    readonly exposedHeaders?: string[];

    /**
     * Whether credentials are allowed.
     */
    readonly allowCredentials?: boolean;

    /**
     * The max age of the request.
     */
    readonly maxAge?: number;
}

/**
 * Router settings for Base applications.
 */
export interface RouterSettings {
    /**
     * Cors settings for the router.
     */
    readonly cors?: RouterCorsSettings;

    /**
     * A map of paths to rewrite to other paths.
     */
    readonly rewrite?: Record<string, string>;

    /**
     * A map of routes that should not be logged
     * or true to disable for all routes.
     */
    readonly disableAccessLog?: boolean | string[];

    /**
     * Bound workers, by name, that call this worker on a visitor's behalf,
     * such as a website calling its API from its own server. Such a call
     * comes from the website, not the visitor, so it may name the visitor
     * in the `base-forwarded-ip` and `base-forwarded-country` headers, which
     * then become the request's `ipAddress` and `origin.country`. They are
     * read only on a call that arrives over a service binding from a listed
     * worker (`RequestContext.routing`), which a client cannot forge, and
     * ignored on every other request.
     */
    readonly forwardedClientWorkers?: string[];
}
