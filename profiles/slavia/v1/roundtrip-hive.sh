#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# An authoring test. Only the game reads the compiled package at runtime.
set -euo pipefail
ums=$(cd "$(dirname "$0")/../../.." && pwd)
game=$(cd "${SLAVIA_ROOT:-$ums/../Chronicles-of-Slavia}" && pwd)
# Use the very checkout the game's path dependency selects.
engine=$(cd "$game/../Enaction-Engine" && pwd)
cd "$ums"
fixtures=profiles/slavia/v1/fixtures/hive
out=$(mktemp -d "${TMPDIR:-/tmp}/slavia-hive.XXXXXXXX")
trap 'rm -rf -- "$out"' EXIT
command -v jq >/dev/null || { echo 'jq is required' >&2; exit 1; }

# Set explicit targets so that an ambient CARGO_TARGET_DIR cannot point us
# at an old binary. The checkout's normal Cargo caches are reusable.
build() {
    local dir=$1
    shift
    cargo build --locked --manifest-path "$dir/Cargo.toml" --target-dir "$dir/target" "$@"
}
build "$ums" -p ums-profile-sdk --bin ums-profile
build "$game/tools/slavia-hive" --bin slavia-hive
build "$engine" -p enaction-trace --example compare-observer
compiler="$ums/target/debug/ums-profile"
scene="$game/tools/slavia-hive/target/debug/slavia-hive"
probe="$engine/target/debug/examples/compare-observer"

compile() {
    "$compiler" compile --profile chronicles-of-slavia --game-root "$game" --source "$1" --output "$2"
}
play() {
    "$scene" --package "$1" --observations "$2.psv" --trace "$2.trace"
}
reject() {
    local reason=$1
    shift
    if "$@" >"$out/refusal" 2>&1; then
        echo "unexpected acceptance: $*" >&2
        exit 1
    fi
    grep -Fq "$reason" "$out/refusal" || { cat "$out/refusal" >&2; exit 1; }
}

for name in distant earshot nearby earshot-yes earshot-no nearby-yes nearby-no; do
    file="$out/$name"
    for pass in 1 2; do
        compile "$fixtures/$name.ums.json" "$file.$pass.json"
        play "$file.$pass.json" "$file.$pass"
    done
    for ext in json psv trace; do cmp "$file.1.$ext" "$file.2.$ext"; done
done

# Independent browser observations, including after telling and reloading.
actual="$out/actual.psv"
cat "$out/distant.1.psv" >"$actual"
for name in earshot nearby; do
    cmp <(head -1 "$actual") <(head -1 "$out/$name.1.psv")
    tail -n +2 "$out/$name.1.psv" >>"$actual"
done
reference="$game/tools/hive-reference"
diff -u "$reference/bees.psv" "$actual"
if [[ "${CHECK_ELIXIR:-0}" == 1 ]]; then
    elixir "$reference/compare.exs" "$reference/bees.psv" "$actual"
fi

# Vary one world fact. The listener should hear the same sound in both
# worlds, while witnesses should report opposite values. No one tells.
for range in earshot nearby; do
    yes="$out/$range-yes.1"
    no="$out/$range-no.1"
    jq -se '.[0].tell == false and .[0].follows == true and
        (.[0] | .follows = false) == .[1]' "$yes.json" "$no.json" >/dev/null
    "$probe" different "$yes.trace" "$no.trace" anya
    if [[ "$range" == earshot ]]; then
        "$probe" same "$yes.trace" "$no.trace" donna
    else
        "$probe" different "$yes.trace" "$no.trace" donna
    fi
done

# Fail closed on vacuous comparison, a mislabelled witness, a forged
# conclusion or a source position outside the game-owned domain.
reject 'no world change' "$probe" same "$yes.trace" "$yes.trace" donna
reject 'unexpected observer result' "$probe" same "$yes.trace" "$no.trace" donna
jq '.knows_following = true' "$out/earshot.1.json" >"$out/forged.json"
reject 'knows_following' play "$out/forged.json" "$out/forged"
jq '.donna.x = 5201' "$fixtures/earshot.ums.json" >"$out/invalid.ums.json"
reject 'donna.x' compile "$out/invalid.ums.json" "$out/invalid.json"
echo 'Slavia hive passed: 7 deterministic packages and replays, browser observations, paired perspectives and refusal controls.'
