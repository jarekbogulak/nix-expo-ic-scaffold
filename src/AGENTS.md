# Backend Guidelines: Internet Computer with Rust

## Rust Best Practices for Internet Computer Development
- Follow Rust idioms and ownership system; minimize unsafe blocks
- Use Result and Option types with proper error handling via ? operator
- Implement domain logic in structs with impl blocks
- Prefer immutable variables (let) over mutable ones (let mut)
- Use strong typing with enums for state representation
- Follow RAII pattern for resource management
- Leverage iterators for collection operations
- Implement common traits: Debug, Clone, Serialize, Deserialize
- Use the type system to prevent errors at compile time
- Apply appropriate lifetime annotations
- Follow naming conventions: snake_case for functions/variables, CamelCase for types
- Optimize for WebAssembly size and performance
- Avoid heavy dependencies to reduce canister size
- Use asynchronous programming patterns for IC inter-canister calls (`async fn`, `ic_cdk::spawn`)
- Implement proper memory management to prevent leaks
- Use stable features to ensure compatibility with IC's Rust toolchain

## WebAssembly Limitations
- Do not use standard I/O operations (file system, network access, stdin/stdout)
- All external communication must use the IC API provided by the ic-cdk
- Code must be compatible with WebAssembly compilation targets
- Be mindful of memory limitations in the WebAssembly environment

## Rust-Specific Restrictions
- Do not use std::thread; use ic_cdk::spawn instead
- Do not use std::thread::sleep; use ic_cdk_timers instead
- Do not use std::time::Instant; use ic_cdk::api::time instead
- Do not use std::env::var; use env! macro for compile-time values only
- Avoid async/await patterns requiring runtimes like Tokio

## Crate Usage Guidelines
- Required CDK crates:
  - ic-cdk: Core methods for IC system API interaction
  - ic-cdk-macros: Provides #[update], #[query], #[init], etc.
  - ic-cdk-timers: For scheduling timers and periodic tasks
- Manage Candid interfaces with `candid::export_service!` or via `.did` files; generate bindings using `dfx generate`
- Avoid crates with I/O operations unless those operations are never called
- Do not rely on browser-specific Wasm modes (watch for __wbindgen_describe errors)
- Use `ic_cdk::api::management_canister::main::raw_rand` for secure randomness
- no-std crates are generally safe to use

## Prohibited Crates and Alternatives
- Do not use tokio; use ic_cdk::spawn instead
- Do not use HTTP request crates directly; use "HTTP outcalls" or the "gateway API"
- Avoid dependencies with native code or system calls
- Be cautious with crates that use std::thread or std::time features

## State Management
- Use thread_local! with Cell or RefCell for temporary global mutable state
- For upgrade-safe persistence, use the `ic-stable-structures` crate (StableBTreeMap, StableCell, etc.)
- Keep state management code organized and separated from business logic
- Aim for target-independent code; isolate System API interactions

## Canister Method Organization
- Use #[update] for state-modifying operations
- Use #[query] for read-only operations
- Use #[composite_query] when a query calls other canisters
- Use #[init] for canister initialization
- Group related functionality into modules
- Expose a clean API surface defined by Candid interfaces
- Use "[] | [T]" as the TypeScript binding for "opt T" – Candid optional type T

## Observability and Metrics
- Expose canister metrics for monitoring
- Implement metrics exposure via a #[query] method or HTTP gateway
- Add appropriate logging for debugging and monitoring
- Consider integrating with IC-compatible monitoring tools (Prometheus exporters, dashboards)

## Message Inspection and Security
- Use #[inspect_message] for lightweight message inspection
- Call ic0.accept_message() within #[inspect_message] to accept messages
- Only implement a single function with #[inspect_message]
- Do not return values from #[inspect_message] functions
- Do not rely solely on inspect_message for access control — validate caller() inside update methods

## Testing
- Write unit tests that can run on standard Rust toolchain
- Use PocketIC for integration and upgrade testing
- Consider mocking the IC environment for controlled testing
- Test upgrade scenarios explicitly
- Verify stable memory persistence across upgrades

## Performance Considerations
- Optimize for cycles consumption (IC's gas equivalent)
- Be mindful of memory usage patterns
- Consider the performance implications of inter-canister calls
- Batch operations when possible to reduce round trips
- Cache frequently accessed data appropriately
- Shrink Wasm binaries using `ic-wasm shrink` or `wasm-opt`

## Documentation
- Document public interfaces with rustdoc comments
- Generate and maintain Candid (.did) files
- Document state management approaches
- Include examples of how to call canister methods
- Document upgrade paths and breaking changes

## dfx Best Practices
- Use `dfx identity` to manage principals securely
- Pin dependencies and settings in `dfx.json` for reproducibility
- Use `dfx generate` for Candid/TypeScript binding generation

## Security Guidelines
- Enforce access control in update methods with `ic_cdk::caller()`
- Validate cycle requirements with `msg_cycles_available`
- Reject calls if insufficient cycles
- Use minimal interfaces and principle of least privilege
- Audit dependencies with `cargo-audit` and `cargo-deny`
