pub(super) struct View {
    pub pointer: Option<i32>,
    pub x: f64,
    pub y: f64,
    pub yaw: f64,
    pub pitch: f64,
    pub paused: bool,
    pub hovering: bool,
    pub dirty: bool,
}

impl Default for View {
    fn default() -> Self {
        Self {
            pointer: None,
            x: 0.0,
            y: 0.0,
            yaw: 0.0,
            pitch: 0.0,
            paused: false,
            hovering: false,
            dirty: true,
        }
    }
}
