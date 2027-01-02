;; SPDX-License-Identifier: AGPL-3.0-or-later
;; SPDX-FileCopyrightText: 2025-2026 Jonathan D.A. Jewell <j.d.a.jewell@open.ac.uk>
;;
;; manifest.scm — the Guix development shell for Universal Modding Studio.
;; Replaces the former flake.nix dev shell (Nix is not part of the estate,
;; Jonathan 02/01/2027). Packages mirror the tooling the flake declared
;; (just); the full toolchain package is guix.scm.
;;
;;   guix shell -m manifest.scm
;;   guix time-machine -C channels.scm -- shell -m manifest.scm   # pinned Guix
(specifications->manifest
 (list "just"))
