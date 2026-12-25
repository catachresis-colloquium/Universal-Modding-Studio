// SPDX-License-Identifier: AGPL-3.0-or-later
// SPDX-FileCopyrightText: 2025-2026 Jonathan D.A. Jewell <j.d.a.jewell@open.ac.uk>

//! Rust representation of the UMS portal design reference.
//!
//! `docs/design/ums-portal.html` is a core part of Universal Modding
//! Studio: the interface mock-up fixing what the studio should look
//! and feel like (topbar, lens bar, workspace tree, canvas building
//! of floors and rooms, inspector, dock). It is a design reference,
//! not a claim that the frontend is implemented; see
//! `docs/design/UMS-PORTAL.adoc`.
//!
//! This crate exists so that relevance is machine-readable and
//! cannot be forgotten. Invariants are stated for Creusot/Pearlite
//! under the `creusot` feature and exercised as ordinary tests in
//! default builds. UMS had no Creusot usage before this crate;
//! wiring `cargo creusot` into CI is a follow-up, not claimed here.

#![forbid(unsafe_code)]

#[cfg(feature = "creusot")]
use creusot_contracts::*;

/// Top bar: brand, project/branch/status chips, actions.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Topbar {
    pub project: String,
    pub branch: String,
}

/// A lens: one way of looking at the same authored world.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Lens {
    pub name: String,
    pub active: bool,
}

/// Workspace tree entry (actor, system, mission, information...).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TreeItem {
    pub id: String,
    pub label: String,
    pub selected: bool,
}

/// One room on a canvas floor. `danger`/`rift` mirror the portal's
/// room styling classes.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Room {
    pub id: String,
    pub label: String,
    pub danger: bool,
    pub rift: bool,
    pub selected: bool,
}

/// One floor: a row of rooms. Invariant: at least one room.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Floor {
    pub rooms: Vec<Room>,
}

/// Canvas building. Invariant: at least one floor.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Building {
    pub floors: Vec<Floor>,
}

/// Inspector panel for the current selection.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Inspector {
    pub selected_id: Option<String>,
}

/// Bottom dock (output, problems, timeline...).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Dock {
    pub tabs: Vec<String>,
    pub active_tab: Option<String>,
}

/// The whole portal, as drawn in `ums-portal.html`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Portal {
    pub topbar: Topbar,
    pub lenses: Vec<Lens>,
    pub tree: Vec<TreeItem>,
    pub canvas: Building,
    pub inspector: Inspector,
    pub dock: Dock,
}

/// Why a portal model is not a faithful portal.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum PortalError {
    NoFloors,
    EmptyFloor { floor: usize },
    NoActiveLens,
    MultipleActiveLenses,
    SelectedRoomMissing { id: String },
    ActiveDockTabMissing { tab: String },
}

impl Building {
    /// Total rooms across all floors.
    ///
    /// Pearlite: `result == sum of floor room counts`.
    #[cfg_attr(feature = "creusot", ensures(result@ == self.floors@.iter().map(|f| f.rooms@.len()).sum()))]
    pub fn room_count(&self) -> usize {
        self.floors.iter().map(|f| f.rooms.len()).sum()
    }

    pub fn room(&self, id: &str) -> Option<&Room> {
        self.floors
            .iter()
            .flat_map(|f| f.rooms.iter())
            .find(|r| r.id == id)
    }
}

impl Portal {
    /// Check the portal invariants.
    ///
    /// Pearlite postcondition: on `Ok`, floors and rooms are
    /// non-empty, exactly one lens is active, and any inspector
    /// selection names an existing room.
    pub fn validate(&self) -> Result<(), PortalError> {
        if self.canvas.floors.is_empty() {
            return Err(PortalError::NoFloors);
        }
        for (floor, f) in self.canvas.floors.iter().enumerate() {
            if f.rooms.is_empty() {
                return Err(PortalError::EmptyFloor { floor });
            }
        }
        match self.lenses.iter().filter(|l| l.active).count() {
            0 => return Err(PortalError::NoActiveLens),
            1 => {}
            _ => return Err(PortalError::MultipleActiveLenses),
        }
        if let Some(id) = &self.inspector.selected_id
            && self.canvas.room(id).is_none()
        {
            return Err(PortalError::SelectedRoomMissing { id: id.clone() });
        }
        if let Some(tab) = &self.dock.active_tab
            && !self.dock.tabs.iter().any(|t| t == tab)
        {
            return Err(PortalError::ActiveDockTabMissing { tab: tab.clone() });
        }
        Ok(())
    }

    /// The portal as drawn: three floors, one active lens.
    pub fn reference() -> Self {
        let room = |id: &str, label: &str| Room {
            id: id.into(),
            label: label.into(),
            danger: false,
            rift: false,
            selected: false,
        };
        Portal {
            topbar: Topbar {
                project: "Universal Modding Studio".into(),
                branch: "main".into(),
            },
            lenses: vec![Lens {
                name: "World".into(),
                active: true,
            }],
            tree: vec![TreeItem {
                id: "building".into(),
                label: "Building".into(),
                selected: true,
            }],
            canvas: Building {
                floors: vec![
                    Floor {
                        rooms: vec![room("top", "Top floor")],
                    },
                    Floor {
                        rooms: vec![room("mid", "Middle floor")],
                    },
                    Floor {
                        rooms: vec![room("ground", "Ground floor")],
                    },
                ],
            },
            inspector: Inspector {
                selected_id: Some("ground".into()),
            },
            dock: Dock {
                tabs: vec!["Output".into()],
                active_tab: Some("Output".into()),
            },
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reference_portal_validates() {
        let p = Portal::reference();
        assert_eq!(p.validate(), Ok(()));
        assert_eq!(p.canvas.room_count(), 3);
    }

    #[test]
    fn empty_building_refused() {
        let mut p = Portal::reference();
        p.canvas.floors.clear();
        assert_eq!(p.validate(), Err(PortalError::NoFloors));
    }

    #[test]
    fn missing_selection_refused() {
        let mut p = Portal::reference();
        p.inspector.selected_id = Some("nowhere".into());
        assert!(matches!(
            p.validate(),
            Err(PortalError::SelectedRoomMissing { .. })
        ));
    }

    #[test]
    fn two_active_lenses_refused() {
        let mut p = Portal::reference();
        p.lenses.push(Lens {
            name: "Systems".into(),
            active: true,
        });
        assert_eq!(p.validate(), Err(PortalError::MultipleActiveLenses));
    }
}
