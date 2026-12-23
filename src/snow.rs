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
    event: u32,
    dirty: bool,
}

#[function_component]
pub fn Atmosphere(props: &AtmosphereProps) -> Html {
    let canvas = use_node_ref();
    let active = use_state_eq(|| false);
    let state = use_mut_ref(|| Weather {
        particles: Vec::with_capacity(64),
        event: 0,
        dirty: false,
    });
    {
        let state = state.clone();
        let event = props.burst_event;
        let active = active.clone();
        use_effect_with(props.burst, move |id| {
            let mut s = state.borrow_mut();
            if s.event == *id {
                return;
            }
            s.event = *id;
            if util::reduced_motion() {
                return;
            }
            if let Some(e) = event.filter(|e| e.x.is_finite() && e.y.is_finite()) {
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
                active.set(true);
            }
        });
    }
    {
        let canvas = canvas.clone();
        let state = state.clone();
        let active = active.clone();
        use_effect_with(*active, move |running| {
            let mut previous = util::now();
            let mut size = (0_u32, 0_u32);
            // The canvas is now only used for short spark bursts. Snow itself is a
            // compositor-only CSS layer, so an idle scene does zero canvas work.
            let timer = running.then(|| {
                Interval::new(16, move || {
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
                    if s.particles.is_empty() && !s.dirty {
                        active.set(false);
                        return;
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
                    let ratio = w
                        .device_pixel_ratio()
                        .clamp(1.0, 1.5)
                        .min((4_000_000.0 / (width * height).max(1.0)).sqrt());
                    let next = ((width * ratio) as u32, (height * ratio) as u32);
                    if size != next {
                        size = next;
                        canvas.set_width(size.0);
                        canvas.set_height(size.1);
                    }
                    let Some(ctx) = canvas
                        .get_context("2d")
                        .ok()
                        .flatten()
                        .and_then(|c| c.dyn_into::<CanvasRenderingContext2d>().ok())
                    else {
                        active.set(false);
                        return;
                    };
                    let _ = ctx.set_transform(ratio, 0.0, 0.0, ratio, 0.0, 0.0);
                    ctx.clear_rect(0.0, 0.0, width, height);
                    s.dirty = false;
                    if reduced {
                        s.particles.clear();
                        active.set(false);
                        return;
                    }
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
                })
            });
            move || drop(timer)
        });
    }
    html! {
        <>
        <div class={classes!("snowfall", if props.is_room { "is-room" } else { "is-intro" })} aria-hidden="true">
            { for (0..28).map(|i| {
                let x = (i * 37 + 11) % 100;
                let delay = ((i * 53) % 95) as f64 / 10.0;
                let dur = 10.0 + (i % 7) as f64 * 1.6;
                let size = 2.4 + (i % 4) as f64 * 1.0;
                let drift = ((i % 5) as f64 - 2.0) * 16.0;
                html! { <i style={format!("--x:{x}%;--delay:-{delay}s;--dur:{dur}s;--size:{size}px;--drift:{drift}px")}></i> }
            }) }
        </div>
        <canvas id="atmosphere" ref={canvas} aria-hidden="true"></canvas>
        </>
    }
}
