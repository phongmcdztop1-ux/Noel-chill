# Noël — OpenCode

For Rust, WASM, Cargo and release work anywhere in this project, load the `ohmyrust` skill. Run `doctor` and `audit` from the project root before changing Rust. Use the project MCP server or `node tools/ohmyrust.mjs <command>` with OhMyRust 0.5.0 installed. Preserve `.ohmyrust/project.json`: Clippy targets wasm32 and tests run on the host.

Run `gate --receipt` and `inspect` after changes. Report failures, warnings and degraded checks separately. Also build with `trunk build --release --public-url ./` and run applicable browser tests sequentially. Use one Cargo job and one test Chrome at a time. Preserve the Vietnamese journey, saved formats and offline behavior described in README.md.
