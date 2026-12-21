// Copyright 2026 System, Inc.
// SPDX-License-Identifier: Apache-2.0

/**
 * The type an `@RpcService` class `implements` for its contract.
 *
 * A contract lists what a caller passes; the service also takes what the
 * dispatcher injects (`@InjectRequestContext`), after the contract's
 * parameters. `implements Contract` would reject those extra parameters
 * unless they were optional, and an optional injected value has to be
 * unwrapped in every procedure. `implements RpcImplementation<Contract>`
 * accepts them as declared:
 *
 * ```ts
 * @RpcService({ visibility: 'public' })
 * export class AccountRpcService implements RpcImplementation<AccountRpc> {
 *     @RequireSessionAccess()
 *     @Rpc()
 *     async getProfile(
 *         @InjectRequestContext(AccountRequestContextKey)
 *         accountContext: SessionAccountContext,
 *     ): Promise<ProfileJson> { … }
 * }
 * ```
 *
 * Each procedure still has to accept the contract's parameters, in order,
 * and return what the contract returns.
 */
export type RpcImplementation<Contract> = {
    [Procedure in keyof Contract]: Contract[Procedure] extends (
        ...parameters: infer Parameters
    ) => infer Result
        ? RpcProcedureImplementation<Parameters, Result>
        : Contract[Procedure];
};

/**
 * A procedure taking the contract's parameters and then anything injected.
 * Declared as a method so its parameters compare bivariantly, as they do
 * for `implements`: a service's validated input class may carry more than
 * the contract's request shape.
 */
type RpcProcedureImplementation<Parameters extends unknown[], Result> = {
    // Injected parameters are whatever the service declares: `unknown` would
    // reject every typed one.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    procedure(...parameters: [...Parameters, ...any[]]): Result;
}['procedure'];
