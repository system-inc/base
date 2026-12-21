// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

export const HTTP_HEADER_AUTHORIZATION = 'authorization';
export const HTTP_HEADER_REFERER = 'referer';
export const HTTP_HEADER_ACCEPT_LANGUAGE = 'accept-language';
export const HTTP_HEADER_ACCEPT = 'accept';
export const HTTP_HEADER_ACCEPT_ENCODING = 'accept-encoding';
export const HTTP_HEADER_CONTENT_TYPE = 'content-type';
export const HTTP_HEADER_CONTENT_LENGTH = 'content-length';
export const HTTP_HEADER_USER_AGENT = 'user-agent';
export const HTTP_HEADER_CONNECTION = 'connection';
export const HTTP_HEADER_COOKIE = 'cookie';
export const HTTP_HEADER_SET_COOKIE = 'set-cookie';
export const HTTP_HEADER_CACHE_CONTROL = 'cache-control';

export const CF_HEADER_COUNTRY = 'cf-ipcountry';
export const CF_HEADER_IP_ADDRESS = 'cf-connecting-ip';

export const BASE_HEADER_REQUEST_ID = 'base-request-id';
export const BASE_HEADER_WEB_SOCKET_ID = 'base-websocket-id';
export const BASE_HEADER_WEB_SOCKET_FETCH = 'base-websocket-fetch';

/**
 * The visitor's IP address, sent by a bound worker that calls on a
 * visitor's behalf (`RouterSettings.forwardedClientWorkers`).
 */
export const BASE_HEADER_FORWARDED_IP_ADDRESS = 'base-forwarded-ip';

/**
 * The visitor's country (ISO 3166-1 alpha-2), sent with
 * `BASE_HEADER_FORWARDED_IP_ADDRESS`.
 */
export const BASE_HEADER_FORWARDED_COUNTRY = 'base-forwarded-country';
