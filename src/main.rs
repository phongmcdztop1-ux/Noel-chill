mod art;
mod config;
mod crown;
mod decor;
mod export;
mod foliage;
mod gift_layout;
mod intro;
mod lyrics;
mod model;
mod outdoor;
mod player;
mod radio;
mod room;
mod settings;
mod snow;
mod tree;
mod tree_design;
mod tree_render;
mod util;

use config::Content;
use gloo_timers::callback::Timeout;
use std::rc::Rc;
use web_sys::HtmlAudioElement;
use yew::prelude::*;

#[derive(Clone, Copy, PartialEq, Eq)]
enum Scene {
    Intro,
    Room,
    Outdoor,
}

fn initial_content() -> (Content, Option<String>) {
    let hash = util::window()
        .and_then(|w| w.location().hash().ok())
        .unwrap_or_default();
    if let Some(raw) = hash.strip_prefix("#card=") {
        return match Content::decode(raw) {
            Ok(c) => (c, Some("Đang xem thiệp được gửi riêng cho bạn.".into())),
            Err(e) => (
                Content::default(),
                Some(format!(
                    "Không đọc được liên kết: {e} Đang dùng thiệp mặc định."
                )),
            ),
        };
    }
    if let Some(raw) = util::stored(config::STORAGE_KEY) {
        return match Content::decode(&raw) {
            Ok(c) => (c, None),
            Err(e) => (
                Content::default(),
                Some(format!(
                    "Nội dung đã lưu bị lỗi: {e} Đang dùng bản mặc định."
                )),
            ),
        };
    }
    (Content::default(), None)
}

#[function_component]
fn App() -> Html {
    let initial = use_memo((), |_| initial_content());
    let content = use_state_eq(|| Rc::new(initial.0.clone()));
    let opened = use_state_eq(|| Rc::new(util::load_opened().unwrap_or_default()));
    let tree_design = use_state_eq(|| Rc::new(tree_design::TreeDesign::load()));
    let studio_open = use_state_eq(|| false);
    let studio_editing = use_state_eq(|| false);
    let studio_was_open = use_mut_ref(|| false);
    let scene = use_state_eq(|| Scene::Intro);
    let entering = use_state_eq(|| false);
    let leaving = use_state_eq(|| false);
    let busy = use_mut_ref(|| false);
    let timers = use_mut_ref(Vec::<Timeout>::new);
    let audio_ref = use_node_ref();
    let playing = use_state_eq(|| false);
    let blocked = use_state_eq(|| false);
    let started = use_mut_ref(|| false);
    let toast = use_state_eq(|| initial.1.clone());
    let toast_timer = use_mut_ref(|| None::<Timeout>);
    let burst = use_state_eq(|| 0_u32);
    let burst_event = use_state_eq(|| None::<snow::Burst>);
    let show_toast = {
        let toast = toast.clone();
        Callback::from(move |message: String| toast.set(Some(message)))
    };
    let decorate_intro = {
        let open = studio_open.clone();
        let editing = studio_editing.clone();
        Callback::from(move |_: ()| {
            editing.set(false);
            open.set(true);
        })
    };
    let decorate_room = {
        let open = studio_open.clone();
        let editing = studio_editing.clone();
        Callback::from(move |_: ()| {
            editing.set(true);
            open.set(true);
        })
    };
    let close_studio = {
        let open = studio_open.clone();
        Callback::from(move |_: ()| open.set(false))
    };
    let apply_tree = {
        let tree_design = tree_design.clone();
        let open = studio_open.clone();
        let toast = show_toast.clone();
        Callback::from(move |design: tree_design::TreeDesign| {
            let saved = util::store(tree_design::STORAGE_KEY, &design.encode());
            tree_design.set(Rc::new(design));
            open.set(false);
            if !saved {
                toast.emit(
                    "Cây đã sẵn sàng cho lần xem này; trình duyệt đang chặn lưu thiết kế.".into(),
                );
            }
        })
    };
    {
        let was_open = studio_was_open.clone();
        use_effect_with((*studio_open, *scene), move |(open, scene)| {
            if !*open && *was_open.borrow() {
                util::focus_id(match scene {
                    Scene::Room => "decor-open",
                    Scene::Outdoor => "outdoor-title",
                    Scene::Intro => "intro",
                });
            }
            *was_open.borrow_mut() = *open;
        });
    }
    {
        let toast = toast.clone();
        let timer = toast_timer.clone();
        use_effect_with((*toast).clone(), move |message| {
            timer.borrow_mut().take();
            util::present_toast(message.is_some());
            if message.is_some() {
                let toast = toast.clone();
                *timer.borrow_mut() = Some(Timeout::new(6500, move || toast.set(None)));
            }
        });
    }
    {
        let timers = timers.clone();
        let toast_timer = toast_timer.clone();
        let audio_ref = audio_ref.clone();
        use_effect_with((), move |_| {
            if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                let v = util::stored("noel-volume-v1")
                    .and_then(|s| s.parse::<f64>().ok())
                    .filter(|v| v.is_finite() && (0.0..=1.0).contains(v))
                    .unwrap_or(0.42);
                a.set_volume(v);
            }
            if let Some(root) = util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.document_element())
            {
                let _ = root.set_attribute("data-effects", "full");
                let _ = root.set_attribute("data-app-ready", "true");
            }
            util::focus_id("intro");
            move || {
                timers.borrow_mut().clear();
                toast_timer.borrow_mut().take();
            }
        });
    }
    let start_music = {
        let audio_ref = audio_ref.clone();
        let playing = playing.clone();
        let blocked = blocked.clone();
        let started = started.clone();
        Callback::from(move |_: ()| {
            if *started.borrow() {
                return;
            }
            if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                *started.borrow_mut() = true;
                a.set_current_time(0.0);
                player::play_audio(a, playing.clone(), blocked.clone());
            }
        })
    };
    let open = {
        let scene = scene.clone();
        let entering = entering.clone();
        let leaving = leaving.clone();
        let busy = busy.clone();
        let timers = timers.clone();
        let burst = burst.clone();
        let event = burst_event.clone();
        Callback::from(move |_: ()| {
            if *busy.borrow() || *scene != Scene::Intro {
                return;
            }
            *busy.borrow_mut() = true;
            timers.borrow_mut().clear();
            leaving.set(true);
            let scene = scene.clone();
            let leaving = leaving.clone();
            let entering = entering.clone();
            let lock = busy.clone();
            let burst = burst.clone();
            let event = event.clone();
            let finish_entering = entering.clone();
            let duration = if util::reduced_motion() { 0 } else { 450 };
            timers.borrow_mut().push(Timeout::new(duration, move || {
                scene.set(Scene::Room);
                util::scroll_top();
                leaving.set(false);
                entering.set(true);
                *lock.borrow_mut() = false;
                event.set(Some(snow::Burst {
                    x: 600.0,
                    y: 320.0,
                    strength: 1,
                }));
                burst.set(*burst + 1);
            }));
            timers
                .borrow_mut()
                .push(Timeout::new(duration + 650, move || {
                    finish_entering.set(false)
                }));
        })
    };
    let go_outdoor = {
        let scene = scene.clone();
        let entering = entering.clone();
        let leaving = leaving.clone();
        let busy = busy.clone();
        let timers = timers.clone();
        let burst = burst.clone();
        let event = burst_event.clone();
        Callback::from(move |_: ()| {
            if *busy.borrow() || *scene != Scene::Room {
                return;
            }
            *busy.borrow_mut() = true;
            timers.borrow_mut().clear();
            leaving.set(true);
            let scene = scene.clone();
            let leaving = leaving.clone();
            let entering = entering.clone();
            let lock = busy.clone();
            let burst = burst.clone();
            let event = event.clone();
            let entering_on = entering.clone();
            let entering_off = entering.clone();
            let duration = if util::reduced_motion() { 0 } else { 450 };
            timers.borrow_mut().push(Timeout::new(duration, move || {
                scene.set(Scene::Outdoor);
                util::scroll_top();
                leaving.set(false);
                entering_on.set(true);
                *lock.borrow_mut() = false;
                event.set(Some(snow::Burst {
                    x: 600.0,
                    y: 320.0,
                    strength: 1,
                }));
                burst.set(*burst + 1);
            }));
            timers
                .borrow_mut()
                .push(Timeout::new(duration + 650, move || {
                    entering_off.set(false);
                }));
        })
    };
    let room_from_outdoor = {
        let scene = scene.clone();
        let entering = entering.clone();
        let leaving = leaving.clone();
        let busy = busy.clone();
        let timers = timers.clone();
        Callback::from(move |_: ()| {
            if *busy.borrow() || *scene != Scene::Outdoor {
                return;
            }
            *busy.borrow_mut() = true;
            timers.borrow_mut().clear();
            leaving.set(true);
            let scene = scene.clone();
            let leaving = leaving.clone();
            let entering = entering.clone();
            let lock = busy.clone();
            let entering_on = entering.clone();
            let finish_entering = entering.clone();
            let duration = if util::reduced_motion() { 0 } else { 280 };
            timers.borrow_mut().push(Timeout::new(duration, move || {
                scene.set(Scene::Room);
                util::scroll_top();
                leaving.set(false);
                entering_on.set(true);
                *lock.borrow_mut() = false;
                util::focus_id("room-title");
            }));
            timers
                .borrow_mut()
                .push(Timeout::new(duration + 350, move || {
                    finish_entering.set(false);
                }));
        })
    };
    let back = {
        let scene = scene.clone();
        let leaving = leaving.clone();
        let busy = busy.clone();
        let timers = timers.clone();
        let audio_ref = audio_ref.clone();
        let content = content.clone();
        let started = started.clone();
        let playing = playing.clone();
        Callback::from(move |_: ()| {
            if *busy.borrow() || *scene != Scene::Room {
                return;
            }
            *busy.borrow_mut() = true;
            timers.borrow_mut().clear();
            *started.borrow_mut() = false;
            if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                let _ = a.pause();
                a.set_src(&content.music_src);
                a.load();
            }
            playing.set(false);
            leaving.set(true);
            let scene = scene.clone();
            let leaving = leaving.clone();
            let lock = busy.clone();
            timers.borrow_mut().push(Timeout::new(
                if util::reduced_motion() { 0 } else { 300 },
                move || {
                    scene.set(Scene::Intro);
                    util::scroll_top();
                    leaving.set(false);
                    *lock.borrow_mut() = false;
                    util::focus_id("intro");
                },
            ));
        })
    };
    let onburst = {
        let burst = burst.clone();
        let event = burst_event.clone();
        Callback::from(move |(x, y, strength): (f64, f64, u8)| {
            event.set(Some(snow::Burst { x, y, strength }));
            burst.set(*burst + 1);
        })
    };
    let change_content = {
        let content = content.clone();
        let audio_ref = audio_ref.clone();
        let started = started.clone();
        Callback::from(move |c: Rc<Content>| {
            if content.music_src != c.music_src {
                if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                    let _ = a.pause();
                    a.set_src(&c.music_src);
                    a.load();
                }
                *started.borrow_mut() = false;
            }
            content.set(c);
        })
    };
    let tools = html! {<settings::Settings content={(*content).clone()} onchange={change_content} toast={show_toast.clone()}/>};
    html! {
        <>
        <audio id="audio" ref={audio_ref.clone()} src={content.music_src.clone()} preload="metadata" loop={model::MUSIC_CONFIG.loop_track} hidden={true}></audio>
        <snow::Atmosphere is_room={*scene == Scene::Room} burst={*burst} burst_event={*burst_event}/>
        if *scene == Scene::Room {
            <room::Room audio_ref={audio_ref.clone()} playing={playing.clone()} audio_blocked={blocked.clone()} onback={back} onoutside={go_outdoor} toast={show_toast.clone()} entering={*entering} leaving={*leaving} onburst={onburst} content={(*content).clone()} opened={opened.clone()} design={(*tree_design).clone()} ondecorate={decorate_room}>{tools}</room::Room>
        } else if *scene == Scene::Outdoor {
            <outdoor::Outdoor onback={room_from_outdoor} entering={*entering} leaving={*leaving} content={(*content).clone()}/>
        } else {
            <intro::Intro onopen={open} onmusicstart={start_music} leaving={*leaving} content={(*content).clone()} ondecorate={decorate_intro} decorating={*studio_open}/>
        }
        if *studio_open {<decor::TreeStudio design={(*tree_design).clone()} content={(*content).clone()} onapply={apply_tree} onclose={close_studio} editing={*studio_editing}/>}
        <div id="toast" popover="manual" class={classes!("toast",if toast.is_some(){"is-visible"}else{""})} role="status" aria-live="polite">{toast.as_deref().map(str::to_owned).unwrap_or_default()}</div>
        </>
    }
}

fn main() {
    tree_render::install_geometry();
    if let Some(root) = util::window()
        .and_then(|w| w.document())
        .and_then(|d| d.get_element_by_id("root"))
    {
        yew::Renderer::<App>::with_root(root).render();
    }
}
