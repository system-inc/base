// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

/**
 * The procedure, or what it was asked for, does not exist (HTTP 404).
 */
export const RPC_ERROR_CODE_NOT_FOUND = 'NOT_FOUND';

/**
 * The caller may not make this call (HTTP 401 or 403).
 */
export const RPC_ERROR_CODE_NOT_ALLOWED = 'NOT_ALLOWED';

/**
 * The client could not read the server's response.
 */
export const RPC_ERROR_CODE_MALFORMED_RESPONSE = 'MALFORMED_RESPONSE';

/**
 * The arguments failed deserialization or validation (HTTP 400 or 422).
 */
export const RPC_ERROR_CODE_VALIDATION_ERROR = 'VALIDATION_ERROR';

/**
 * The server understood the call and refused it for another reason the
 * caller can act on, such as a conflict (409) or a rate limit (429); the
 * failure's `cause.statusCode` and `cause.errorCode` say which.
 */
export const RPC_ERROR_CODE_REJECTED = 'REJECTED';

/**
 * The server failed (HTTP 5xx, or an error the procedure did not model).
 */
export const RPC_ERROR_CODE_INTERNAL_ERROR = 'INTERNAL_ERROR';

export type RpcErrorCode =
    | typeof RPC_ERROR_CODE_NOT_FOUND
    | typeof RPC_ERROR_CODE_NOT_ALLOWED
    | typeof RPC_ERROR_CODE_MALFORMED_RESPONSE
    | typeof RPC_ERROR_CODE_VALIDATION_ERROR
    | typeof RPC_ERROR_CODE_REJECTED
    | typeof RPC_ERROR_CODE_INTERNAL_ERROR;
