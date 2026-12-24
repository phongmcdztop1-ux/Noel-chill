//! Openly licensed Christmas recordings from Wikimedia Commons.
//! Generated from Commons category metadata on 2026-12-24; every entry keeps its
//! creator, license and source link. Audio streams directly from Wikimedia.

pub struct RadioTrack {
    pub title: &'static str,
    pub artist: &'static str,
    pub license: &'static str,
    pub license_url: &'static str,
    pub source_url: &'static str,
    pub audio_url: &'static str,
}

mod catalog;
pub use catalog::TRACKS;
