//! Alphabetical catalog of the Commons Christmas recordings.
//! Track entries live in adjacent data modules so no source file grows unwieldy.

use super::RadioTrack;

mod part_01;
mod part_02;
mod part_03;
mod part_04;
mod part_05;
mod part_06;
mod part_07;

const TRACK_COUNT: usize = 259;

const PARTS: [&[RadioTrack]; 7] = [
    part_01::ITEMS,
    part_02::ITEMS,
    part_03::ITEMS,
    part_04::ITEMS,
    part_05::ITEMS,
    part_06::ITEMS,
    part_07::ITEMS,
];

const EMPTY: RadioTrack = RadioTrack {
    title: "",
    artist: "",
    license: "",
    license_url: "",
    source_url: "",
    audio_url: "",
};

const fn copy_tracks(destination: &mut [RadioTrack], offset: usize, source: &[RadioTrack]) {
    let mut index = 0;
    while index < source.len() {
        destination[offset + index] = RadioTrack {
            title: source[index].title,
            artist: source[index].artist,
            license: source[index].license,
            license_url: source[index].license_url,
            source_url: source[index].source_url,
            audio_url: source[index].audio_url,
        };
        index += 1;
    }
}

const fn build_tracks() -> [RadioTrack; TRACK_COUNT] {
    let mut tracks = [const { EMPTY }; TRACK_COUNT];
    let mut offset = 0;
    let mut part = 0;
    while part < PARTS.len() {
        copy_tracks(&mut tracks, offset, PARTS[part]);
        offset += PARTS[part].len();
        part += 1;
    }
    tracks
}

static DATA: [RadioTrack; TRACK_COUNT] = build_tracks();

pub static TRACKS: &[RadioTrack] = &DATA;
