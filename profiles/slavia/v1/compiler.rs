// SPDX-License-Identifier: AGPL-3.0-or-later
//! Slavia's bee-tree authoring boundary. Only the game resolves the encounter.
use crate::ProfileError;
use serde::{Deserialize, Deserializer, de};
use serde_json::{Value, json};
use std::fs;
use std::path::Path;

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct Manifest {
    profile: String,
    version: u32,
    package_format: String,
    source_profile_version: String,
    scene: String,
    max_x: u32,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Source {
    format: String,
    #[serde(deserialize_with = "object")]
    profile: Profile,
    scene: String,
    #[serde(deserialize_with = "object")]
    anya: Greeter,
    #[serde(deserialize_with = "object")]
    donna: Observer,
    follows: bool,
    tell: bool,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Profile {
    id: String,
    version: String,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Greeter {
    x: u32,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Observer {
    x: u32,
    facing: String,
}

// Serde also accepts positional arrays for structs. Source and contract fields
// must be named, including nested objects, and duplicates must remain errors.
fn object<'de, D: Deserializer<'de>, T: Deserialize<'de>>(input: D) -> Result<T, D::Error> {
    struct Object<T>(std::marker::PhantomData<T>);
    impl<'de, T: Deserialize<'de>> de::Visitor<'de> for Object<T> {
        type Value = T;

        fn expecting(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
            f.write_str("an object with named fields")
        }

        fn visit_map<M: de::MapAccess<'de>>(self, map: M) -> Result<T, M::Error> {
            T::deserialize(de::value::MapAccessDeserializer::new(map))
        }
    }
    input.deserialize_map(Object(std::marker::PhantomData))
}

fn read<T: de::DeserializeOwned>(path: &Path) -> Result<T, ProfileError> {
    let bytes = fs::read(path).map_err(|error| ProfileError::Io {
        path: path.to_owned(),
        error: error.to_string(),
    })?;
    let mut input = serde_json::Deserializer::from_slice(&bytes);
    object(&mut input)
        .and_then(|value| input.end().map(|_| value))
        .map_err(|error| ProfileError::Json {
            path: path.to_owned(),
            error: error.to_string(),
        })
}

pub fn compile(source_path: &Path, game_root: &Path) -> Result<Value, ProfileError> {
    let contract = game_root.join("contracts/slavia/v1/manifest.json");
    package(read(source_path)?, read(&contract)?)
}

fn package(source: Source, game: Manifest) -> Result<Value, ProfileError> {
    let invalid = |msg: &str| ProfileError::Invalid(vec![msg.to_owned()]);
    let declared: Value = serde_json::from_str(include_str!("profile.json"))
        .map_err(|e| invalid(&format!("invalid embedded Slavia profile: {e}")))?;
    if declared["profile"]["id"] != game.profile
        || declared["profile"]["version"] != game.source_profile_version
        || game.version != 1
        || game.package_format != "slavia-hive/1"
        || game.scene != "bee-tree"
        || game.max_x != 5200
    {
        return Err(invalid("unsupported Slavia game contract for the bee tree"));
    }
    if source.format != "ums-slavia-hive/1"
        || source.profile.id != game.profile
        || source.profile.version != game.source_profile_version
        || source.scene != game.scene
    {
        return Err(invalid(
            "Slavia source format, profile or scene does not match the game contract",
        ));
    }
    for (actor, x) in [("anya", source.anya.x), ("donna", source.donna.x)] {
        if x > game.max_x {
            return Err(invalid(&format!("{actor}.x must be in 0..={}", game.max_x)));
        }
    }
    let facing = match source.donna.facing.as_str() {
        "left" => -1,
        "right" => 1,
        _ => return Err(invalid("donna.facing must be left or right")),
    };
    Ok(json!({
        "contract": game.package_format,
        "scene": game.scene,
        "anya_x": source.anya.x,
        "donna_x": source.donna.x,
        "facing": facing,
        "follows": source.follows,
        "tell": source.tell
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn manifest() -> Value {
        json!({
            "profile": "chronicles-of-slavia", "version": 1, "packageFormat": "slavia-hive/1",
            "sourceProfileVersion": "1.0.0", "scene": "bee-tree", "maxX": 5200
        })
    }

    fn source() -> Value {
        serde_json::from_str(include_str!("fixtures/hive/earshot.ums.json")).unwrap()
    }

    fn build(source: Value, game: Value) -> Result<Value, String> {
        let source = object(source).map_err(|e| e.to_string())?;
        let game = object(game).map_err(|e| e.to_string())?;
        package(source, game).map_err(|e| e.to_string())
    }

    #[test]
    fn compiles_each_authored_case_to_exactly_the_wire_fields() {
        let dir =
            Path::new(env!("CARGO_MANIFEST_DIR")).join("../../profiles/slavia/v1/fixtures/hive");
        for (case, x, follows, tell) in [
            ("distant", 1450, true, true),
            ("earshot", 1720, true, true),
            ("nearby", 2035, true, true),
            ("earshot-yes", 1720, true, false),
            ("earshot-no", 1720, false, false),
            ("nearby-yes", 2035, true, false),
            ("nearby-no", 2035, false, false),
        ] {
            let source = read(&dir.join(format!("{case}.ums.json"))).unwrap();
            let game = serde_json::from_value(manifest()).unwrap();
            assert_eq!(
                package(source, game).unwrap(),
                json!({
                    "contract": "slavia-hive/1", "scene": "bee-tree",
                    "anya_x": 2100, "donna_x": x, "facing": 1, "follows": follows, "tell": tell
                }),
                "{case}"
            );
        }
    }

    #[test]
    fn left_and_both_coordinate_limits_are_valid() {
        let mut input = source();
        input["anya"]["x"] = json!(0);
        input["donna"] = json!({"x": 5200, "facing":"left"});
        let out = build(input, manifest()).unwrap();
        assert_eq!(out["anya_x"], 0);
        assert_eq!(out["donna_x"], 5200);
        assert_eq!(out["facing"], -1);
    }

    #[test]
    fn rejects_incompatible_game_contracts() {
        for (key, bad) in [
            ("version", json!(2)),
            ("sourceProfileVersion", json!("2.0.0")),
            ("profile", json!("another-game")),
            ("packageFormat", json!("slavia-hive/2")),
            ("scene", json!("another-scene")),
            ("maxX", json!(5201)),
        ] {
            let mut game = manifest();
            game[key] = bad;
            assert!(build(source(), game).is_err(), "{key}");
        }
    }

    #[test]
    fn rejects_positional_records_and_duplicate_fields() {
        let positional = json!([
            "chronicles-of-slavia",
            1,
            "slavia-hive/1",
            "1.0.0",
            "bee-tree",
            5200
        ]);
        assert!(build(source(), positional).is_err());
        let mut raw = serde_json::Deserializer::from_str(r#"{"x":1,"x":2}"#);
        assert!(object::<_, Greeter>(&mut raw).is_err());
    }

    #[test]
    fn rejects_invalid_sources_instead_of_silently_coercing_or_dropping_data() {
        for (key, bad) in [
            ("/format", json!("ums-slavia-hive/2")),
            ("/scene", json!("another-scene")),
            ("/profile/id", json!("another-game")),
            ("/profile/version", json!("1.0.1")),
            ("/anya/x", json!(5201)),
            ("/donna/x", json!(5201)),
            ("/anya/x", json!(-1)),
            ("/donna/x", json!(1.5)),
            ("/donna/facing", json!("up")),
            ("/donna/facing", json!({"right":null})),
            ("/anya", json!([2100])),
            ("/donna", json!([1720, "right"])),
            ("/profile", json!(["chronicles-of-slavia", "1.0.0"])),
            ("/follows", json!("false")),
            ("/tell", json!(1)),
        ] {
            let mut input = source();
            *input.pointer_mut(key).unwrap() = bad;
            assert!(build(input, manifest()).is_err(), "{key}");
        }
        let mut extra = source();
        extra["donna"]["knows"] = json!(true);
        assert!(build(extra, manifest()).is_err());
        let mut missing = source();
        missing.as_object_mut().unwrap().remove("tell");
        assert!(build(missing, manifest()).is_err());
    }
}
