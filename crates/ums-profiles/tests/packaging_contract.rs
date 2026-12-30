// SPDX-License-Identifier: AGPL-3.0-or-later
// SPDX-FileCopyrightText: 2025-2026 Jonathan D.A. Jewell <j.d.a.jewell@open.ac.uk>
//
//! The packaging contract for the two package compilers, as tests.
//!
//! See `docs/PACKAGING-CONTRACT.adoc`. The game root here is a small
//! synthetic one written to a temporary directory, so these tests check the
//! compiler's own behaviour and need no game checkout. They say nothing
//! about whether a real game loads the result.
//!
//! Tests named `fault_` pass while a shortfall exists and must be inverted
//! when it is fixed.

use serde_json::{Value, json};
use std::fs;
use std::path::{Path, PathBuf};
use ums_profiles::{compile_cytoville, compile_idaptik};

/// A case name, an edit that breaks a valid source, and part of the reason expected.
type RefusalCase = (&'static str, fn(&mut Value), &'static str);

fn game_root(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("ums-pc-{}-{name}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

fn write(path: &Path, value: &Value) {
    fs::create_dir_all(path.parent().unwrap()).unwrap();
    fs::write(path, serde_json::to_vec(value).unwrap()).unwrap();
}

fn assert_stable(package: &Value) {
    let bytes = serde_json::to_vec(package).unwrap();
    let back: Value = serde_json::from_slice(&bytes).unwrap();
    assert_eq!(&back, package, "parse(serialise(p)) == p");
    assert_eq!(serde_json::to_vec(&back).unwrap(), bytes, "bytes stable");
}

// --------------------------------------------------------------- Cytoville

fn cyto_contract() -> Value {
    json!({
        "profile": "cytoville", "version": 1,
        "packageFormat": "cytoville-package/1",
        "sourceProfileVersion": "1.0.0",
        "requiredCollections": ["LOCATIONS", "ITEMS"],
        "requiredDistricts": ["old-town"]
    })
}

fn cyto_source() -> Value {
    json!({
        "profile": {"id": "cytoville", "version": "1.0.0"},
        "content": {
            "LOCATIONS": {"old-town": {"name": "Old Town"}},
            "ITEMS": [{"id": "key"}],
            "EXTRA": {"kept": true}
        }
    })
}

fn cyto(name: &str, source: &Value) -> Result<Value, String> {
    let root = game_root(name);
    write(
        &root.join("contracts/cytoville/v1/manifest.json"),
        &cyto_contract(),
    );
    let src = root.join("source.json");
    write(&src, source);
    let out = compile_cytoville(&src, &root).map_err(|e| e.to_string());
    let _ = fs::remove_dir_all(&root);
    out
}

#[test]
fn cytoville_same_input_gives_the_same_bytes_and_round_trips() {
    let a = cyto("det-a", &cyto_source()).unwrap();
    let b = cyto("det-b", &cyto_source()).unwrap();
    assert_eq!(
        serde_json::to_vec(&a).unwrap(),
        serde_json::to_vec(&b).unwrap()
    );
    assert_stable(&a);
}

#[test]
fn cytoville_keeps_all_content_including_collections_the_contract_does_not_name() {
    let package = cyto("keep", &cyto_source()).unwrap();
    assert_eq!(package["content"], cyto_source()["content"]);
    assert_eq!(package["content_sha256"].as_str().unwrap().len(), 64);
}

#[test]
fn cytoville_refuses_invalid_sources_with_a_reason() {
    let cases: [RefusalCase; 4] = [
        ("id", |s| s["profile"]["id"] = json!("other"), "mismatch"),
        (
            "version",
            |s| s["profile"]["version"] = json!("9.9.9"),
            "mismatch",
        ),
        (
            "content",
            |s| s["content"] = json!([]),
            "content must be an object",
        ),
        (
            "district",
            |s| s["content"]["LOCATIONS"] = json!({}),
            "required district is missing",
        ),
    ];
    for (what, breaker, reason) in cases {
        let mut source = cyto_source();
        breaker(&mut source);
        let error = cyto(what, &source).expect_err(what);
        assert!(error.contains(reason), "{what}: {error}");
    }
}

/// Shortfall: the refusal for a missing collection does not say which one.
#[test]
fn fault_cytoville_missing_collection_reason_does_not_name_the_collection() {
    let mut source = cyto_source();
    source["content"].as_object_mut().unwrap().remove("ITEMS");
    let error = cyto("noname", &source).expect_err("missing ITEMS");
    assert_eq!(error, "required content collection is missing");
    assert!(!error.contains("ITEMS"));
}

/// Shortfall: a top-level source field outside `profile` and `content` is
/// dropped from the package without an error or a warning.
#[test]
fn fault_cytoville_silently_drops_unknown_top_level_source_fields() {
    let mut source = cyto_source();
    source["credits"] = json!("a designer's note");
    let package = cyto("drop", &source).expect("still compiles");
    assert!(
        !serde_json::to_string(&package)
            .unwrap()
            .contains("designer")
    );
}

// ----------------------------------------------------------------- IDApTIK

fn ida_contract() -> Value {
    json!({
        "contract_id": "idaptik-contract", "contract_version": "1.0.0",
        "profile_id": "idaptik", "game_id": "idaptik",
        "package_format": "idaptik-package/v1",
        "scenario_format": "idaptik-scenario/v1",
        "taxonomy_terms": ["alpha", "beta"]
    })
}

fn ida_scenario() -> Value {
    json!({
        "scenario_id": "s-1", "format": "idaptik-scenario/v1",
        "rooms": [{"id": "r"}], "doors": [{"id": "d"}],
        "cameras": [{"id": "c"}], "objectives": [{"id": "o"}],
        "props": {}
    })
}

fn ida_source() -> Value {
    json!({
        "contract": {
            "id": "idaptik-contract", "version": "1.0.0",
            "metadata_path": "contracts/meta.json",
            "scenario_path": "contracts/scenario.json"
        },
        "profile": {"id": "idaptik", "version": "1.0.0"},
        "package": {
            "scenario_id": "s-1",
            "seed": 7,
            "taxonomy": {"alpha": 1, "beta": 2},
            "actors": [{"id": "guard"}, {"id": "visitor"}],
            "custom_note": "kept"
        }
    })
}

fn ida(name: &str, source: &Value) -> Result<Value, String> {
    let root = game_root(name);
    write(&root.join("contracts/meta.json"), &ida_contract());
    write(&root.join("contracts/scenario.json"), &ida_scenario());
    let src = root.join("source.json");
    write(&src, source);
    let out = compile_idaptik(&src, &root).map_err(|e| e.to_string());
    let _ = fs::remove_dir_all(&root);
    out
}

#[test]
fn idaptik_same_input_gives_the_same_bytes_and_round_trips() {
    let a = ida("det-a", &ida_source()).unwrap();
    let b = ida("det-b", &ida_source()).unwrap();
    assert_eq!(
        serde_json::to_vec(&a).unwrap(),
        serde_json::to_vec(&b).unwrap()
    );
    assert_stable(&a);
}

#[test]
fn idaptik_keeps_every_package_field_and_carries_the_scenario_unchanged() {
    let package = ida("keep", &ida_source()).unwrap();
    for (key, value) in ida_source()["package"].as_object().unwrap() {
        assert_eq!(&package[key], value, "package field {key}");
    }
    assert_eq!(package["scenario"], ida_scenario());
    assert_eq!(package["format"], json!("idaptik-package/v1"));
}

#[test]
fn idaptik_refuses_invalid_sources_with_a_reason() {
    let cases: [RefusalCase; 6] = [
        (
            "cid",
            |s| s["contract"]["id"] = json!("x"),
            "/contract/id does not match",
        ),
        (
            "cver",
            |s| s["contract"]["version"] = json!("2.0.0"),
            "/contract/version does not match",
        ),
        (
            "pver",
            |s| s["profile"]["version"] = json!("1.0.1"),
            "identity/version is incompatible",
        ),
        (
            "sid",
            |s| s["package"]["scenario_id"] = json!("other"),
            "scenario_id does not match",
        ),
        (
            "tax",
            |s| s["package"]["taxonomy"] = json!({"alpha": 1}),
            "taxonomy keys differ",
        ),
        (
            "actors",
            |s| s["package"]["actors"] = json!([{"id": "guard"}]),
            "package needs a security",
        ),
    ];
    for (what, breaker, reason) in cases {
        let mut source = ida_source();
        breaker(&mut source);
        let error = ida(what, &source).expect_err(what);
        assert!(error.contains(reason), "{what}: {error}");
    }
    let mut source = ida_source();
    source["generate"] = json!({});
    let error = ida("gen", &source).expect_err("generate below 1.1.0");
    assert!(
        error.contains("generate needs game contract 1.1.0"),
        "{error}"
    );
}

/// Shortfall: a `package` field named `scenario`, `format`, `contract` or
/// `compatibility` is overwritten by the compiler without an error.
#[test]
fn fault_idaptik_silently_overwrites_reserved_package_fields() {
    let mut source = ida_source();
    source["package"]["scenario"] = json!({"mine": true});
    source["package"]["format"] = json!("my-format");
    let package = ida("over", &source).expect("still compiles");
    assert_eq!(package["scenario"], ida_scenario());
    assert_eq!(package["format"], json!("idaptik-package/v1"));
}

/// Shortfall: a top-level source field outside those the compiler reads is
/// dropped without an error.
#[test]
fn fault_idaptik_silently_drops_unknown_top_level_source_fields() {
    let mut source = ida_source();
    source["credits"] = json!("a designer's note");
    let package = ida("drop", &source).expect("still compiles");
    assert!(
        !serde_json::to_string(&package)
            .unwrap()
            .contains("designer")
    );
}

/// Shortfall: the message asks for "a security and non-security actor" but
/// the check is only that there are two actors of any sort.
#[test]
fn fault_idaptik_actor_rule_counts_actors_and_ignores_their_roles() {
    let mut source = ida_source();
    source["package"]["actors"] = json!([{"role": "security"}, {"role": "security"}]);
    assert!(ida("roles", &source).is_ok());
}
