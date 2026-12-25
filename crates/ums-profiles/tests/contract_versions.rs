// SPDX-License-Identifier: AGPL-3.0-or-later
// SPDX-FileCopyrightText: 2025-2026 Jonathan D.A. Jewell <j.d.a.jewell@open.ac.uk>
//! What `compile_idaptik` does at each game contract version.
//!
//! The version always comes from the game checkout's own `contract.json`. To
//! test a version the real checkout does not carry, each test copies the real
//! contract and scenario into a temporary game root and rewrites only
//! `contract_version` there. Like `profiles.rs`, there is no skip path: with
//! no game checkout these tests fail.
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};
use ums_profiles::compile_idaptik;

const CONTRACT: &str = "contracts/idaptik/v1/contract.json";
const SCENARIO: &str = "contracts/idaptik/v1/fixtures/ghost-lobby-scenario.json";

fn root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .expect("workspace root")
}

fn idaptik_root() -> PathBuf {
    match std::env::var_os("IDAPTIK_ROOT") {
        Some(explicit) => PathBuf::from(explicit),
        None => match root().parent() {
            Some(meta) => meta.join("IDApTIK"),
            None => panic!("UMS must have a meta-repos parent, or set IDAPTIK_ROOT"),
        },
    }
}

fn read(path: &Path) -> Value {
    serde_json::from_str(
        &fs::read_to_string(path).unwrap_or_else(|e| panic!("{}: {e}", path.display())),
    )
    .unwrap_or_else(|e| panic!("{}: {e}", path.display()))
}

/// A temporary game root whose contract says `game_version` (`None` removes
/// the field), plus a copy of `fixture` that declares `source_version`.
/// Returns the compile result; the temporary tree is removed first.
fn compile_at(
    fixture: &str,
    source_version: &str,
    game_version: Option<&str>,
) -> Result<Value, String> {
    static NEXT: AtomicUsize = AtomicUsize::new(0);
    let fake = std::env::temp_dir().join(format!(
        "ums-contract-versions-{}-{}",
        std::process::id(),
        NEXT.fetch_add(1, Ordering::SeqCst)
    ));
    fs::create_dir_all(fake.join("contracts/idaptik/v1/fixtures")).expect("temporary game root");
    let mut contract = read(&idaptik_root().join(CONTRACT));
    match game_version {
        Some(version) => contract["contract_version"] = version.into(),
        None => {
            contract
                .as_object_mut()
                .expect("contract object")
                .remove("contract_version");
        }
    }
    fs::write(fake.join(CONTRACT), contract.to_string()).expect("write contract");
    fs::copy(idaptik_root().join(SCENARIO), fake.join(SCENARIO)).expect("copy scenario");
    let mut source = read(&root().join("profiles/idaptik/v1").join(fixture));
    source["contract"]["version"] = source_version.into();
    let source_path = fake.join("source.ums.json");
    fs::write(&source_path, source.to_string()).expect("write source");

    let result = compile_idaptik(&source_path, &fake).map_err(|error| error.to_string());
    fs::remove_dir_all(&fake).expect("remove temporary game root");
    result
}

#[test]
fn generate_is_refused_below_1_1_0_and_outside_major_1() {
    // The source agrees with the game on the version each time, so the
    // version gate is the only rule that can object.
    for version in ["1.0.0", "1.0.9", "0.9.0", "0.1.1", "2.0.0", "2.1.0"] {
        let error = compile_at("two-storey.ums.json", version, Some(version))
            .expect_err(&format!("generate must be refused at contract {version}"));
        assert!(
            error.contains("generate needs game contract 1.1.0")
                && error.contains(&format!("found {version}")),
            "contract {version}: {error}"
        );
    }
}

#[test]
fn generate_is_refused_when_the_version_is_not_three_numbers() {
    for version in ["1.1", "1.1.0.0", "1.x.0", "1.1.0-rc1", ""] {
        let error = compile_at("two-storey.ums.json", version, Some(version))
            .expect_err(&format!("generate must be refused at contract `{version}`"));
        assert!(
            error.contains("generate needs game contract 1.1.0"),
            "contract `{version}`: {error}"
        );
    }
}

#[test]
fn generate_is_refused_when_the_game_contract_states_no_version() {
    let error = compile_at("two-storey.ums.json", "1.1.0", None)
        .expect_err("generate must be refused when the contract has no version");
    assert!(
        error.contains("generate needs game contract 1.1.0") && error.contains("found none"),
        "{error}"
    );
}

#[test]
fn generate_compiles_from_1_1_0_and_the_package_is_labelled_with_the_game_version() {
    for version in ["1.1.0", "1.1.7", "1.2.0", "1.10.3"] {
        let package = compile_at("two-storey.ums.json", version, Some(version))
            .unwrap_or_else(|error| panic!("generate must compile at {version}: {error}"));
        assert_eq!(package["contract"]["version"], version);
        assert_eq!(
            package["scenario"]["storeys"].as_array().map(Vec::len),
            Some(2),
            "contract {version}"
        );
        assert_eq!(
            package["scenario"]["scenario_id"],
            "envelope-002-two-storey"
        );
    }
}

#[test]
fn without_generate_a_1_0_x_contract_compiles_and_the_scenario_is_the_game_fixture() {
    let base = read(&idaptik_root().join(SCENARIO));
    for version in ["1.0.0", "1.0.4"] {
        let package = compile_at("ghost-lobby.ums.json", version, Some(version))
            .unwrap_or_else(|error| panic!("plain source must compile at {version}: {error}"));
        assert_eq!(package["contract"]["version"], version);
        assert_eq!(package["format"], "idaptik-package/v1");
        assert_eq!(package["scenario"], base, "contract {version}");
    }
}

#[test]
fn a_source_that_names_another_contract_version_than_the_game_is_refused() {
    for (source_version, game_version) in [("1.1.0", "1.0.0"), ("1.0.0", "1.1.0")] {
        let error = compile_at("ghost-lobby.ums.json", source_version, Some(game_version))
            .expect_err(&format!(
                "source {source_version} against game {game_version} must be refused"
            ));
        assert!(
            error.contains("/contract/version does not match game contract"),
            "source {source_version}, game {game_version}: {error}"
        );
    }
}
