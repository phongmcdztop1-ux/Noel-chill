use crate::util;
use gloo_timers::callback::Interval;
use wasm_bindgen::JsCast;
use web_sys::{CanvasRenderingContext2d, HtmlCanvasElement};
use yew::prelude::*;

#[derive(Clone, Copy, PartialEq)]
pub struct Burst {
    pub x: f64,
    pub y: f64,
    pub strength: u8,
}
#[derive(Properties, PartialEq)]
pub struct AtmosphereProps {
    pub is_room: bool,
    pub burst: u32,
    pub burst_event: Option<Burst>,
}
struct Particle {
    x: f64,
    y: f64,
    vx: f64,
    vy: f64,
    life: f64,
}
struct Weather {
    particles: Vec<Particle>,
    flakes: Vec<(f64, f64, f64)>,
    event: u32,
    room: bool,
    dirty: bool,
}

#[function_component]
pub fn Atmosphere(props: &AtmosphereProps) -> Html {
    let canvas = use_node_ref();
    let state = use_mut_ref(|| Weather {
        particles: Vec::with_capacity(64),
        flakes: (0..36)
            .map(|_| {
                (
                    js_sys::Math::random(),
                    js_sys::Math::random(),
                    0.6 + js_sys::Math::random(),
                )
            })
            .collect(),
        event: 0,
        room: false,
        dirty: true,
    });
    {
        let state = state.clone();
        let room = props.is_room;
        use_effect_with(room, move |_| {
            let mut s = state.borrow_mut();
            s.room = room;
            s.dirty = true;
        });
    }
    {
        let state = state.clone();
        let event = props.burst_event;
        use_effect_with(props.burst, move |id| {
            let mut s = state.borrow_mut();
            if s.event == *id {
                return;
            }
            s.event = *id;
            if util::reduced_motion() {
                return;
            }
            if let Some(e) = event {
                let count = match e.strength {
                    0 => 16,
                    1 => 36,
                    _ => 56,
                };
                s.particles.clear();
                for i in 0..count {
                    let a = i as f64 / count as f64 * std::f64::consts::TAU;
                    let speed = 45.0 + js_sys::Math::random() * 120.0;
                    s.particles.push(Particle {
                        x: e.x,
                        y: e.y,
                        vx: a.cos() * speed,
                        vy: a.sin() * speed,
                        life: 1.4,
                    });
                }
                s.dirty = true;
            }
        });
    }
    {
        let canvas = canvas.clone();
        let state = state.clone();
        use_effect_with((), move |_| {
            let mut previous = util::now();
            let mut size = (0_u32, 0_u32);
            let mut previous_reduced = false;
            let timer = Interval::new(33, move || {
                let now = util::now();
                let dt = ((now - previous) / 1000.0).clamp(0.0, 0.06);
                previous = now;
                if util::document_hidden() {
                    return;
                }
                let Some(w) = util::window() else { return };
                let Some(canvas) = canvas.cast::<HtmlCanvasElement>() else {
                    return;
                };
                let reduced = util::reduced_motion();
                let mut s = state.borrow_mut();
                if previous_reduced != reduced {
                    previous_reduced = reduced;
                    s.dirty = true;
                }
                let width = w
                    .inner_width()
                    .ok()
                    .and_then(|v| v.as_f64())
                    .unwrap_or(1024.0);
                let height = w
                    .inner_height()
                    .ok()
                    .and_then(|v| v.as_f64())
                    .unwrap_or(768.0);
                let ratio = w.device_pixel_ratio().clamp(1.0, 1.5);
                let next = ((width * ratio) as u32, (height * ratio) as u32);
                if size != next {
                    size = next;
                    canvas.set_width(size.0);
                    canvas.set_height(size.1);
                    s.dirty = true;
                }
                if reduced && !s.dirty {
                    return;
                }
                s.dirty = false;
                let Some(ctx) = canvas
                    .get_context("2d")
                    .ok()
                    .flatten()
                    .and_then(|c| c.dyn_into::<CanvasRenderingContext2d>().ok())
                else {
                    return;
                };
                let _ = ctx.set_transform(ratio, 0.0, 0.0, ratio, 0.0, 0.0);
                ctx.clear_rect(0.0, 0.0, width, height);
                if reduced {
                    s.particles.clear();
                }
                ctx.set_fill_style_str("#eee5cf");
                ctx.set_global_alpha(if s.room { 0.22 } else { 0.48 });
                ctx.begin_path();
                let count = if reduced { 12 } else { 36 };
                for (x, y, r) in s.flakes.iter_mut().take(count) {
                    if !reduced {
                        *y = (*y + dt * (0.01 + *r * 0.008)) % 1.0;
                        *x = (*x + dt * 0.002) % 1.0;
                    }
                    ctx.move_to(*x * width + *r, *y * height);
                    let _ = ctx.arc(*x * width, *y * height, *r, 0.0, std::f64::consts::TAU);
                }
                ctx.fill();
                ctx.set_global_alpha(1.0);
                s.particles.retain_mut(|p| {
                    p.life -= dt;
                    p.x += p.vx * dt;
                    p.y += p.vy * dt;
                    p.vy += 38.0 * dt;
                    p.life > 0.0
                });
                ctx.set_fill_style_str("#e7bc76");
                for p in &s.particles {
                    ctx.set_global_alpha(p.life.min(1.0));
                    ctx.fill_rect(p.x, p.y, 2.5, 2.5);
                }
                ctx.set_global_alpha(1.0);
            });
            move || drop(timer)
        });
    }
    html! {<canvas id="atmosphere" ref={canvas} aria-hidden="true"></canvas>}
}
