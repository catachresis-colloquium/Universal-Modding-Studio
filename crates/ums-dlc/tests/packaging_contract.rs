// SPDX-License-Identifier: AGPL-3.0-or-later
// SPDX-FileCopyrightText: 2025-2026 Jonathan D.A. Jewell <j.d.a.jewell@open.ac.uk>
//
//! The validation and packaging contract for DLC manifests, as tests.
//!
//! See `docs/PACKAGING-CONTRACT.adoc`. Clauses tested here:
//!
//! * C2 (stable): a migrated manifest survives serialise then parse unchanged,
//!   and migration is idempotent.
//! * C3 (refusal): an invalid manifest is never migrated.
//! * C4 (closure): every migrated manifest validates.
//! * C1 (loads) is NOT upheld by `check_manifest`: see the `fault_` test.

use std::path::{Path, PathBuf};

use serde_json::{Value, json};
use ums_dlc::{check_manifest, migrate_manifest_v1};

/// A name for a fault, and the edit that puts it into a valid manifest.
type Breaker = (&'static str, fn(&mut Value));

fn repo_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .expect("repo root")
}

fn v1() -> Value {
    let rel = "dlc/vm/dlc-manifest.json";
    let text = std::fs::read_to_string(repo_root().join(rel)).expect(rel);
    serde_json::from_str(&text).expect(rel)
}

fn errors(doc: &Value) -> Vec<String> {
    let mut e = Vec::new();
    check_manifest(doc, &mut e);
    e
}

const LEGACY_KINDS: [&str; 5] = [
    "gameplay-mechanic",
    "puzzle-pack",
    "actor-pack",
    "scenario-definition",
    "asset-pack",
];

#[test]
fn c4_every_legacy_kind_migrates_to_a_valid_manifest() {
    for kind in LEGACY_KINDS {
        let mut old = v1();
        old["kind"] = json!(kind);
        assert_eq!(errors(&old), Vec::<String>::new(), "v1 kind {kind}");
        let new = migrate_manifest_v1(&old).expect(kind);
        assert_eq!(errors(&new), Vec::<String>::new(), "migrated {kind}");
        assert!(!LEGACY_KINDS.contains(&new["kind"].as_str().unwrap()));
    }
}

#[test]
fn c2_migration_is_idempotent_and_survives_serialise_then_parse() {
    for kind in LEGACY_KINDS {
        let mut old = v1();
        old["kind"] = json!(kind);
        let once = migrate_manifest_v1(&old).unwrap();
        let twice = migrate_manifest_v1(&once).unwrap();
        assert_eq!(once, twice, "idempotent for {kind}");

        let bytes = serde_json::to_vec(&once).unwrap();
        let back: Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(back, once, "parse(serialise(m)) == m for {kind}");
        assert_eq!(serde_json::to_vec(&back).unwrap(), bytes, "bytes stable");
        assert_eq!(errors(&back), Vec::<String>::new());
    }
}

#[test]
fn c3_an_invalid_manifest_is_never_migrated() {
    let breakers: [Breaker; 6] = [
        ("bad id", |m| m["id"] = json!("Not Kebab")),
        ("bad version", |m| m["version"] = json!("one")),
        ("unknown kind", |m| m["kind"] = json!("mystery")),
        ("unknown field", |m| m["surprise"] = json!(true)),
        ("bad manifest-version", |m| m["manifest-version"] = json!(3)),
        ("missing id", |m| {
            m.as_object_mut().unwrap().remove("id");
        }),
    ];
    for (what, breaker) in breakers {
        let mut bad = v1();
        breaker(&mut bad);
        assert!(!errors(&bad).is_empty(), "{what} must be invalid");
        assert!(
            migrate_manifest_v1(&bad).is_err(),
            "{what} must not migrate"
        );
    }
    assert!(migrate_manifest_v1(&json!([])).is_err());
}

/// C1 fails at this layer. `check_manifest` reads only the manifest text: it
/// accepts a payload path that names no file, so "validates" does not imply
/// "can be loaded". This test passes while the gap exists and must be turned
/// round (expect an error) when a payload-existence check is added.
#[test]
fn fault_c1_manifest_validates_although_its_payload_file_is_absent() {
    let mut m = migrate_manifest_v1(&v1()).unwrap();
    m["kind"] = json!("edit-script");
    m["payload"] = json!({"format": "idaptik-edit/1", "path": "no-such-file.json"});
    let dir: &Path = &repo_root().join("dlc/vm");
    assert!(!dir.join("no-such-file.json").exists());
    assert_eq!(errors(&m), Vec::<String>::new());
}
