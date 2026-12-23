use crate::{art, config::Content, tree::MagicTree, tree_design::*, util};
use gloo_timers::callback::Timeout;
use std::{collections::HashSet, rc::Rc};
use web_sys::{HtmlDialogElement, HtmlInputElement};
use yew::prelude::*;

/// Species kept as favourites, stored as a JSON array of indices (e.g. `[1,7,23]`).
const FAVORITES_KEY: &str = "noel-favorite-species-v1";
const HISTORY_LIMIT: usize = 32;

fn load_favorites() -> Vec<usize> {
    let mut ids: Vec<usize> = util::stored(FAVORITES_KEY)
        .unwrap_or_default()
        .trim()
        .trim_start_matches('[')
        .trim_end_matches(']')
        .split(',')
        .filter_map(|part| part.trim().parse::<usize>().ok())
        .filter(|index| *index < SPECIES.len())
        .collect();
    ids.sort_unstable();
    ids.dedup();
    ids
}

fn save_favorites(ids: &[usize]) {
    let mut sorted: Vec<usize> = ids
        .iter()
        .copied()
        .filter(|index| *index < SPECIES.len())
        .collect();
    sorted.sort_unstable();
    sorted.dedup();
    let raw = format!(
        "[{}]",
        sorted
            .iter()
            .map(|index| index.to_string())
            .collect::<Vec<_>>()
            .join(",")
    );
    // Storage may be blocked (private mode); favourites then live for this visit only.
    util::store(FAVORITES_KEY, &raw);
}

/// Replace the draft and remember the previous one so it can be undone later.
fn remember(
    draft: &UseStateHandle<TreeDesign>,
    history: &UseStateHandle<Vec<TreeDesign>>,
    next: TreeDesign,
) {
    let mut past = (**history).clone();
    past.push((**draft).clone());
    if past.len() > HISTORY_LIMIT {
        past.remove(0);
    }
    history.set(past);
    draft.set(next);
}

/// Inclusive random integer in `0..=max` that can never step outside the design contract.
fn roll(max: u8) -> u8 {
    let value = (js_sys::Math::random() * (f64::from(max) + 1.0)).floor();
    if value.is_finite() && value >= 0.0 {
        (value as u32).min(u32::from(max)) as u8
    } else {
        0
    }
}

fn inspired_design(current: &TreeDesign) -> TreeDesign {
    let mut next = current.clone();
    // Name, theme and the falling-snow preference belong to the visitor, not the dice.
    next.shape = roll((SHAPES.len() - 1) as u8);
    next.species = roll((SPECIES.len() - 1) as u8);
    next.foliage = roll((FOLIAGE.len() - 1) as u8);
    next.density = 58 + roll(38);
    next.lights = roll((LIGHTS.len() - 1) as u8);
    next.light_motion = roll((LIGHT_MOTIONS.len() - 1) as u8);
    next.brightness = 50 + roll(46);
    next.ornaments = roll((ORNAMENTS.len() - 1) as u8);
    next.ornament_count = 20 + roll(31);
    next.garland = roll((GARLANDS.len() - 1) as u8);
    next.topper = roll((TOPPERS.len() - 1) as u8);
    next.base = roll((BASES.len() - 1) as u8);
    next.skirt = roll((SKIRTS.len() - 1) as u8);
    let mut accents = 0_u16;
    for bit in 0..ACCENTS.len() {
        if js_sys::Math::random() < 0.34 {
            accents |= 1 << bit;
        }
    }
    next.accents = if accents == 0 {
        1 << roll((ACCENTS.len() - 1) as u8)
    } else {
        accents & 0x3FF
    };
    next.frost = matches!(next.theme, 2 | 7) || js_sys::Math::random() < 0.3;
    // Every field was rolled inside the ranges accepted by `TreeDesign::decode`, so the
    // result is always serialisable, even if the visitor has not named the tree yet.
    next
}

const STEPS: &[(&str, &str, &str, &str)] = &[
    (
        "Dáng cây",
        "Mọi điều đẹp đều bắt đầu từ một dáng hình.",
        "Chọn dáng cây",
        "Cậu thích cây thông đầy đặn, thanh mảnh hay những tầng cành xoắn ốc?",
    ),
    (
        "Tán lá",
        "Từng cành nhỏ, từng chiếc lá kim, thành một tán thông thật đầy. Gõ tên không dấu cũng tìm ra, chạm ♡ để giữ mẫu cậu thích.",
        "Chọn tán lá của mình",
        "Lá dẹt, kim ngắn hay chùm lá dài? Xoay cây để ngắm cả những nhánh nhỏ nhé.",
    ),
    (
        "Đèn LED",
        "Mắc lên cành một chút ấm áp.",
        "Thắp sáng cây của mình",
        "Quấn một dây đèn, rồi chọn cách những vì sao nhỏ nhảy múa.",
    ),
    (
        "Đồ treo",
        "Những điều xinh xắn, vừa đủ riêng.",
        "Treo những điều cậu thích",
        "Một quả châu, một chiếc kẹo… mỗi món là một niềm vui nhỏ.",
    ),
    (
        "Đỉnh cây",
        "Để một điều ước ở nơi cao nhất.",
        "Chạm tới điều kỳ diệu",
        "Chọn một điểm nhấn để cây thông có dấu ấn của riêng cậu.",
    ),
    (
        "Của bạn",
        "Một cây thông, một mùa của riêng mình.",
        "Đẹp rồi, cây của cậu đó!",
        "Đặt tên cho cây nhé. Tớ sẽ giấu sáu món quà trên những cành cây này.",
    ),
];

fn choice_icon(field: &str, index: usize, color: &str) -> Html {
    let paths = match field {
        "shape" => match index {
            4 => "M32 5C9 14 1 51 32 54C63 51 55 14 32 5ZM32 54v6",
            5 => "M32 6C17 25 25 42 6 54Q32 61 58 54C39 42 47 25 32 6Z",
            6 => "M32 5Q17 20 20 55H44Q47 20 32 5Z",
            7 => "M32 5Q10 16 25 22Q4 31 20 39Q-4 55 32 57Q68 55 44 39Q60 31 39 22Q54 16 32 5Z",
            8 => "M32 5 6 32 32 57 58 32ZM32 57v4",
            9 => "M32 5Q8 18 7 55H57Q56 18 32 5Z",
            10 => "M32 4 20 17H26L15 29H22L9 42H19L5 56H59L45 42H55L42 29H49L38 17H44Z",
            11 => "M32 5Q12 11 22 20Q2 29 14 38Q1 51 32 56Q63 51 50 38Q62 29 42 20Q52 11 32 5Z",
            1 => "M32 5 20 24h6L14 43h12L17 57h30L38 43h12L38 24h6Z",
            2 => "M32 5 18 23h9L10 40h13L5 56h54L41 40h13L37 23h9Z",
            3 => "M33 5C3 18 56 20 25 31S3 46 44 48 33 58 17 58M31 14C56 20 4 30 37 36S57 49 21 52",
            _ => "M32 5 13 27h10L6 46h14L8 58h48L44 46h14L41 27h10Z",
        },
        "topper" => match index {
            1 => "M32 5v54M9 18l46 27M9 45l46-27M25 10l7 8 7-8M25 54l7-8 7 8M10 25l11-3-2-11M45 53l-2-11 11-3M10 39l11 3-2 11M45 11l-2 11 11 3",
            2 => "M32 21a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm-4 4L19 54h26L36 25M24 27C5 11 2 29 21 40m19-13C59 11 62 29 43 40M23 5h18",
            3 => "M42 8C8 0 0 45 31 55c10 3 19-1 25-9C22 53 14 20 42 8Z",
            4 => "M31 26C-2-6-6 53 29 34l-9 22 13-8 12 8-8-22C73 53 69-6 35 26Zm-2 0h7v10h-7Z",
            5 => "M32 4 12 29l20 31 20-31Zm0 0v56M12 29h40M32 4 23 29l9 31 9-31Z",
            _ => "m32 5 8 17 19 3-14 14 3 19-16-9-17 9 3-19L4 25l20-3Z",
        },
        "base" => match index {
            1 => "M16 16h32L43 52H21Zm-4 0h40M20 45h24M26 21v19m12-19v19M17 53h30",
            2 => "M10 21h44l-6 32H16Zm0 6h44M13 36h38M15 45h34M22 22l3 31m7-31v31m10-31-3 31M17 20C17 4 47 4 47 20",
            3 => "M5 47c0-10 9-12 15-7-1-14 22-16 25-2 14-6 22 13 8 16H17C9 54 5 52 5 47Z",
            _ => "M11 15h42v8H11Zm4 8 6 32h22l6-32M19 45h26M22 51h20",
        },
        "ornaments" => match index {
            2 => "M21 54V20c0-21 26-21 26-3v8H36v-7c0-6-5-6-5 1v35Zm0-13 10 7M21 27l10 7M33 8l9 8",
            3 => "M32 5 10 27l22 32 22-32Zm-22 22h44M32 5 23 27l9 32 9-32Z",
            4 => "m32 8 7 14 17 3-12 12 3 17-15-8-15 8 3-17L8 25l17-3Z",
            6 => "M12 52 52 12M23 14c19-9 37 9 28 28M14 23c-9 19 9 37 28 28",
            _ => "M24 12h16v8H24Zm8 8c26 0 26 37 0 37S6 20 32 20Zm-10 9c-4 4-5 8-3 12M32 5v7",
        },
        "garland" => match index {
            1 => "M6 15c10 42 42 42 52 0M13 33h.1M22 45h.1M34 49h.1M45 42h.1M53 29h.1",
            2 => "m11 15 3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm29 14 4 10 11 4-11 4-4 11-4-11-11-4 11-4ZM35 5v13m-6-6h12",
            3 => "M12 52 52 12M12 12l40 40",
            _ => "M7 14c0 32 50 50 50 0M8 22c10 32 40 35 48 0",
        },
        _ => "M6 22c12 27 38 27 52 0M14 31v9m12-1v9m13-9v9m12-17v9",
    };
    if field == "species" {
        let index = match index {
            6 | 10 => 1,
            7..=9 | 21 | 22 => 0,
            11 | 13 | 14 => 3,
            12 | 15 | 16 => 2,
            17 | 18 | 20 => 4,
            19 | 23 => 5,
            old => old,
        };
        let needles = match index {
            1 => "m17 47-1-14m4 11 9 1m-6-4-1-15m4 12 10-1m-7-3-1-15m4 12 10-1m-6-3-1-14m4 11 10-2m-7-3V16m3 9 9-3m-5-2 1-11m3 8 6-3",
            2 => "m15 49-6-9m9 6 10 4m-7-7-7-12m11 9 11 6m-8-9-8-13m11 9 12 7m-9-10-8-12m11 8 13 5m-10-8-7-12m10 8 12 3m-8-7-5-10m9 6 8 2",
            3 => "m14 50-5-8m8 5 9 3m-6-6-7-10m10 7 10 5m-7-8-9-11m12 8 11 5m-7-9-9-11m12 8 11 6m-8-10-8-10m12 7 10 4m-7-8-6-9m9 6 9 2m-6-6-3-8",
            4 => "m17 47-10-20m10 20 1-23m7 15 2-24m-2 24 16-18m-9 11-6-26m6 26 9-25m-1 17 2-25m-2 25 17-20m-9 12-3-26m3 26 9-24",
            5 => "m18 46-12-17m12 17-6-23m6 23 2-25m-2 25 11-21m-11 21 18-14m-1-3-12-18m12 18-5-24m5 24 3-26m-3 26 11-22m-11 22 19-15m-3-3-10-17m10 17-3-23m3 23 4-24m-4 24 12-20m-12 20 18-13",
            _ => "m16 48-8-11m11 8 12 6m-9-10-9-12m13 8 13 7m-9-11-9-12m13 8 12 7m-8-11-8-11m12 7 11 6m-7-10-7-10m10 7 10 4m-6-9-4-8m7 5 8 2",
        };
        return html! {<svg class="decor-botanical-swatch" viewBox="0 0 64 64" style={format!("color:{color}")} aria-hidden="true"><path d="M12 54 51 10" stroke="#bd9870" stroke-width="1.8"/><path d={needles} fill="none" stroke="currentColor" stroke-width={if index>=4 {"1.1"} else {"1.9"}} stroke-linecap="round"/><path d="m21 42 5-6m9-10 5-6" fill="none" stroke="#d0dfb4" stroke-width=".6"/></svg>};
    }
    html! {<svg class={classes!("decor-choice-icon", (field == "lights").then_some("is-led"))} viewBox="0 0 64 64" style={format!("color:{color}")} aria-hidden="true"><path d={paths} fill={if field == "shape" && index != 3 {"currentColor"} else {"none"}} fill-opacity=".13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        if field == "lights" {{for [ (14,40), (26,48), (39,48), (51,40) ].into_iter().enumerate().map(|(i,(x,y))|html!{<circle cx={x.to_string()} cy={y.to_string()} r="3" fill={if index == 4 { ["#ffbdc6","#a3ccfa","#b6f7d8","#ffe1a3"][i].to_string() } else {color.to_string()}}/>})}}
    </svg>}
}

#[allow(
    clippy::too_many_arguments,
    reason = "The choice groups share Yew state handles but have separate labels, selection and layout options"
)]
fn choices(
    field: &'static str,
    label: &str,
    options: &[Choice],
    selected: u8,
    draft: &UseStateHandle<TreeDesign>,
    history: &UseStateHandle<Vec<TreeDesign>>,
    favorites: Option<&UseStateHandle<Vec<usize>>>,
    compact: bool,
) -> Html {
    html! {
        <fieldset class={classes!("decor-choice-group", compact.then_some("is-compact"))}>
            <legend>{label}</legend>
            <div class={classes!("decor-choice-grid", format!("decor-choices-{field}"))}>
                {for options.iter().enumerate().map(|(i,(title,description,color))| {
                    let draft=draft.clone();
                    let history=history.clone();
                    let onchange=Callback::from(move |_:Event| {let mut d=(*draft).clone();d.set_choice(field,i as u8);remember(&draft,&history,d);});
                    let family = if field == "species" { species_family(i) } else { "" };
                    let favorite = if field == "species" { favorites.map(|f| (i, f.clone(), f.contains(&i))) } else { None };
                    let heart = favorite.map(|(index, favs, active)| {
                        let onclick = Callback::from(move |e: MouseEvent| {
                            // The heart sits inside the label: never let it tick the radio.
                            e.prevent_default();
                            e.stop_propagation();
                            let mut ids = (*favs).clone();
                            if let Some(pos) = ids.iter().position(|id| *id == index) {
                                ids.remove(pos);
                            } else {
                                ids.push(index);
                                ids.sort_unstable();
                            }
                            save_favorites(&ids);
                            favs.set(ids);
                        });
                        html!{<button type="button" id={format!("decor-favorite-{index}")} data-species-index={index.to_string()} class={classes!("decor-favorite", active.then_some("is-favorite"))} aria-pressed={active.to_string()} aria-label={format!("{} {}", if active {"Bỏ yêu thích"} else {"Yêu thích"}, title)} title={if active {"Bỏ khỏi yêu thích"} else {"Thêm vào yêu thích"}} {onclick}><span aria-hidden="true">{if active {"♥"} else {"♡"}}</span></button>}
                    });
                    html!{<label id={format!("decor-{field}-{i}-choice")} data-tree-family={family} class={classes!("decor-choice", (selected as usize==i).then_some("is-selected"))} style={format!("--choice-color:{color}")}>
                        <input type="radio" name={format!("decor-{field}")} id={format!("decor-{field}-{i}")} value={i.to_string()} checked={selected as usize==i} {onchange}/>
                        if !compact { {choice_icon(field,i,color)} }
                        <span class="decor-choice-copy"><strong>{title.to_string()}</strong>if !description.is_empty() {<small>{description.to_string()}</small>}</span>
                        if let Some(heart) = heart { {heart} }
                        <span class="decor-choice-check" aria-hidden="true">{"✓"}</span>
                    </label>}
                })}
            </div>
        </fieldset>
    }
}

fn slider(
    field: &'static str,
    label: &str,
    value: u8,
    min: u8,
    max: u8,
    draft: &UseStateHandle<TreeDesign>,
    history: &UseStateHandle<Vec<TreeDesign>>,
) -> Html {
    let draft = draft.clone();
    let history = history.clone();
    let oninput = Callback::from(move |e: InputEvent| {
        if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
            if let Ok(value) = input.value().parse::<u8>() {
                let mut d = (*draft).clone();
                match field {
                    "density" => d.density = value.clamp(45, 100),
                    "brightness" => d.brightness = value.clamp(25, 100),
                    "ornament_count" => d.ornament_count = value.clamp(12, 60),
                    _ => (),
                }
                if d != *draft {
                    remember(&draft, &history, d);
                }
            }
        }
    });
    html! {<div class="decor-slider"><label for={format!("decor-{field}")}>{label}<output for={format!("decor-{field}")}>{if field=="ornament_count" {value.to_string()} else {format!("{value}%")}}</output></label><input id={format!("decor-{field}")} type="range" min={min.to_string()} max={max.to_string()} value={value.to_string()} step="1" {oninput}/></div>}
}

#[derive(Properties, PartialEq)]
pub struct TreeStudioProps {
    pub design: Rc<TreeDesign>,
    pub content: Rc<Content>,
    pub onapply: Callback<TreeDesign>,
    pub onclose: Callback<()>,
    #[prop_or(false)]
    pub editing: bool,
}

#[function_component]
pub fn TreeStudio(props: &TreeStudioProps) -> Html {
    let draft = use_state_eq(|| (*props.design).clone());
    let history = use_state_eq(Vec::<TreeDesign>::new);
    let species_filter = use_state_eq(|| "all");
    let favorites = use_state_eq(load_favorites);
    let search = use_state_eq(String::new);
    let step = use_state_eq(|| 0_usize);
    let furthest = use_state_eq(|| if props.editing { 5_usize } else { 0 });
    let finishing = use_state_eq(|| false);
    let dialog = use_node_ref();
    let timer = use_mut_ref(|| None::<Timeout>);
    let modal_error = use_state_eq(|| false);
    {
        let dialog = dialog.clone();
        let modal_error = modal_error.clone();
        let timer = timer.clone();
        use_effect_with((), move |_| {
            if let Some(d) = dialog.cast::<HtmlDialogElement>() {
                if d.show_modal().is_err() {
                    modal_error.set(true);
                }
            }
            util::focus_id("decor-step-title");
            move || {
                timer.borrow_mut().take();
            }
        });
    }
    {
        use_effect_with(*step, move |_| {
            util::focus_id("decor-step-title");
            if let Some(el) = util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.get_element_by_id("decor-options"))
            {
                el.set_scroll_top(0);
            }
        });
    }
    let close = {
        let onclose = props.onclose.clone();
        Callback::from(move |_: MouseEvent| onclose.emit(()))
    };
    let cancel = {
        let onclose = props.onclose.clone();
        Callback::from(move |e: Event| {
            e.prevent_default();
            onclose.emit(());
        })
    };
    let next = {
        let step = step.clone();
        let furthest = furthest.clone();
        let draft = draft.clone();
        let finishing = finishing.clone();
        let timer = timer.clone();
        let onapply = props.onapply.clone();
        Callback::from(move |_: MouseEvent| {
            if *finishing {
                return;
            }
            if *step < 5 {
                let n = *step + 1;
                step.set(n);
                furthest.set((*furthest).max(n));
            } else {
                let mut design = (*draft).clone();
                design.name = design.name.trim().to_string();
                if TreeDesign::decode(&design.encode()).is_err() {
                    util::focus_id("decor-tree-name");
                    return;
                }
                finishing.set(true);
                let onapply = onapply.clone();
                *timer.borrow_mut() = Some(Timeout::new(
                    if util::reduced_motion() { 0 } else { 1700 },
                    move || onapply.emit(design),
                ));
            }
        })
    };
    let back = {
        let step = step.clone();
        Callback::from(move |_: MouseEvent| step.set(step.saturating_sub(1)))
    };
    let undo = {
        let draft = draft.clone();
        let history = history.clone();
        Callback::from(move |_: MouseEvent| {
            let mut past = (*history).clone();
            if let Some(mut previous) = past.pop() {
                // The typed name follows the visitor, not the undo stack.
                let name = draft.name.clone();
                previous.name = name.clone();
                if TreeDesign::decode(&previous.encode()).is_ok() || name.trim().is_empty() {
                    history.set(past);
                    draft.set(previous);
                }
            }
        })
    };
    let randomize = {
        let draft = draft.clone();
        let history = history.clone();
        Callback::from(move |_: MouseEvent| {
            let next = inspired_design(&draft);
            if next != *draft {
                remember(&draft, &history, next);
            }
        })
    };
    let name_input = {
        let draft = draft.clone();
        Callback::from(move |e: InputEvent| {
            if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
                let mut d = (*draft).clone();
                d.name = i
                    .value()
                    .chars()
                    .filter(|c| !c.is_control())
                    .take(40)
                    .collect();
                draft.set(d);
            }
        })
    };
    let snow_change = {
        let draft = draft.clone();
        let history = history.clone();
        Callback::from(move |e: Event| {
            if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
                let mut d = (*draft).clone();
                d.snow = i.checked();
                remember(&draft, &history, d);
            }
        })
    };
    let empty = use_memo((), |_| Rc::new(HashSet::new()));
    let name_valid = !draft.name.trim().is_empty();
    let query = normalize_search(&search);
    let favorites_empty = favorites.is_empty();
    let visible_species = |i: usize| -> bool {
        let family = species_family(i);
        let passes_filter = match *species_filter {
            "all" => true,
            "favorites" => favorites.contains(&i),
            other => other == family,
        };
        passes_filter && species_matches(i, &query)
    };
    let matching = (0..SPECIES.len()).filter(|i| visible_species(*i)).count();
    let search_input = {
        let search = search.clone();
        Callback::from(move |e: InputEvent| {
            if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                search.set(input.value());
            }
        })
    };
    let hidden_species = (0..SPECIES.len())
        .filter(|i| !visible_species(*i))
        .map(|i| format!(".decor-species-library #decor-species-{i}-choice{{display:none}}"))
        .collect::<String>();
    html! {
        <dialog ref={dialog} id="decor-dialog" data-theme={draft.theme.to_string()} class={classes!("decor-dialog",(*finishing).then_some("is-celebrating"))} aria-labelledby="decor-title" aria-describedby="decor-introduction" oncancel={cancel} open={*modal_error}>
            <div class="decor-shell" data-step={step.to_string()}>
                <header class="decor-header">
                    <span class="decor-wordmark" aria-hidden="true">{"noël"}<span>{" ✦"}</span></span>
                    <div class="decor-header-copy"><p>{"XƯỞNG GIÁNG SINH CỦA TINY"}</p><h1 id="decor-title">{"Decor my tree"}<span>{" / một chút phép màu của riêng bạn"}</span></h1></div>
                    <winter-tools mode="studio"></winter-tools>
                    <button id="decor-close" class="decor-close" type="button" onclick={close} aria-label="Đóng xưởng trang trí, giữ cây đã lưu" title="Đóng xưởng">{"×"}</button>
                </header>
                <div class="decor-main">
                    <div class="decor-preview">
                        <div class="decor-aurora" aria-hidden="true"></div>
                        <div class="decor-orbit decor-orbit-one" aria-hidden="true"></div><div class="decor-orbit decor-orbit-two" aria-hidden="true"></div>
                        <div class="decor-preview-label"><span></span>{"CÂY CỦA BẠN"}</div>
                        <div class="decor-stage-floor" aria-hidden="true"></div>
                        <MagicTree content={props.content.clone()} design={Rc::new((*draft).clone())} opened={(*empty).clone()} opening={None} onopen={Callback::noop()} studio={true} stage={*furthest as u8}/>
                        <div class="decor-tree-caption"><span>{if *furthest==0 {"MỘT KHỞI ĐẦU NHO NHỎ"} else {"TỪNG CÀNH NHỎ · TỪNG LÁ KIM"}}</span><strong>{if *furthest==0 {"Chọn dáng cây, rồi mình chọn màu lá nhé.".to_string()} else {format!("{} · một mùa xanh của riêng cậu",SPECIES[draft.species as usize].0)}}</strong></div>
                        <div class="decor-tiny"><div class="decor-tiny-actor" aria-hidden="true">{art::tiny_actor(if *finishing {"wow"}else{["curious","happy","sparkle","cheerful","proud","excited"][*step]})}</div><p aria-live="polite">{if *finishing {if props.editing {"Tớ giữ thay đổi rồi. Cùng ngắm cây trong phòng nhé!"} else {"Tớ giữ cây cho cậu rồi. Mình đi mở quà nhé!"}}else if *step==1 {SPECIES[draft.species as usize].1}else{STEPS[*step].3}}</p></div>
                        if *finishing {<div class="decor-celebration" aria-hidden="true">{for (0..32).map(|i|html!{<i style={format!("--i:{i};--angle:{}deg;--distance:{}px;--delay:{}ms",i*137,90+(i*31)%180,i*17)}>{if i%3==0{"✦"}else{"·"}}</i>})}<span>{"Cây của cậu, đẹp theo cách của cậu."}</span></div>}
                    </div>
                    <section class="decor-workspace" aria-labelledby="decor-step-title">
                        <nav class="decor-steps" aria-label="Các bước trang trí cây">
                            {for STEPS.iter().enumerate().map(|(i,(label,_,_,_))|{
                                let target_step=step.clone();let onclick=Callback::from(move |_:MouseEvent|target_step.set(i));
                                html!{<button type="button" id={format!("decor-step-{i}")} class={classes!((i==*step).then_some("is-active"),(i<*furthest).then_some("is-complete"))} aria-label={format!("Bước {}: {label}",i+1)} aria-current={if i==*step {Some("step")}else{None}} disabled={i>*furthest || *finishing} {onclick}><span aria-hidden="true">{if i<*furthest {"✓"}else{["♠","❧","✧","♢","★","❄"][i]}}</span><small>{*label}</small></button>}
                            })}
                        </nav>
                        <div class="decor-tools" role="group" aria-label="Công cụ xưởng trang trí">
                            <p class="decor-progress" aria-live="polite">{format!("Bước {} / 6", *step + 1)}</p>
                            <div class="decor-tools-actions">
                                <button id="decor-undo" class="decor-tool decor-undo" type="button" onclick={undo} disabled={history.is_empty() || *finishing} aria-label="Hoàn tác thay đổi vừa rồi" title="Hoàn tác thay đổi vừa rồi"><span aria-hidden="true">{"↶"}</span>{"Hoàn tác"}</button>
                                <button id="decor-random" class="decor-tool decor-random" type="button" onclick={randomize} disabled={*finishing} aria-label="Ngẫu nhiên cảm hứng: phối một thiết kế mới, giữ tên và bộ màu" title="Phối ngẫu nhiên, giữ tên và bộ màu"><span aria-hidden="true">{"✦"}</span>{"Ngẫu nhiên cảm hứng"}</button>
                            </div>
                        </div>
                        <div id="decor-options" class="decor-options">
                            <fieldset class="decor-fields" disabled={*finishing}>
                            <div class="decor-section-heading" key={*step}><p class="decor-eyebrow">{format!("CHƯƠNG {:02} / 06",*step+1)}</p><h2 id="decor-step-title" tabindex="-1">{STEPS[*step].2}</h2><p id="decor-introduction">{STEPS[*step].1}</p></div>
                            <div class="decor-step-body" key={*step}>
                            {match *step {
                                0=>html!{<>
                                    {choices("shape","Dáng cây của bạn",SHAPES,draft.shape,&draft,&history,None,false)}
                                    <div class="decor-inspiration"><p>{"Phối màu cây và căn phòng"}</p><div>{for THEMES.iter().enumerate().map(|(i,label)|{
                                        let draft=draft.clone();let history=history.clone();let selected=draft.theme==i as u8;
                                        let onclick=Callback::from(move |_:MouseEvent|{let mut d=(*draft).clone();d.apply_theme(i as u8);remember(&draft,&history,d);});
                                        html!{<button type="button" data-theme={i.to_string()} aria-pressed={selected.to_string()} class={format!("decor-preset decor-preset-{i}")} {onclick}><span aria-hidden="true"></span>{*label}</button>}
                                    })}</div><small>{"Bộ phối thay màu lá, đèn và đồ treo. Cậu vẫn có thể đổi từng món ở các bước sau."}</small></div>
                                </>},
                                1=>html!{<>
                                    <p class="decor-collection-heading">{format!("Bộ sưu tập {} loại cây", SPECIES.len())}<small>{format!("Phối mỗi loài với {} dáng cây. Các mẫu được cách điệu cho thiệp Noel.", SHAPES.len())}</small></p>
                                    <div class="decor-species-library" data-species-filter={*species_filter}>
                                        <label class="species-search" for="decor-species-search">{"Tìm trong vườn ươm"}<input id="decor-species-search" type="search" maxlength="80" aria-describedby="species-result" placeholder="Nordmann, Fraser, vân sam, không dấu…" value={(*search).clone()} oninput={search_input}/></label>
                                        <style>{hidden_species}</style>
                                        <div class="decor-species-filters" role="group" aria-label="Lọc nhóm cây">
                                            {for [("all","Tất cả · 24"),("fir","Linh sam · 8"),("spruce","Vân sam · 7"),("pine","Thông chùm · 6"),("soft","Tán mềm · 3")].into_iter().map(|(value,label)|{
                                                let filter=species_filter.clone();
                                                let active=*filter==value;
                                                html!{<button type="button" data-tree-family={value} aria-pressed={active.to_string()} onclick={Callback::from(move |_:MouseEvent|filter.set(value))}>{label}</button>}
                                            })}
                                            {{
                                                let filter=species_filter.clone();
                                                let active=*species_filter=="favorites";
                                                let count=favorites.len();
                                                html!{<button type="button" id="decor-species-favorites-filter" class={classes!("decor-favorites-filter",active.then_some("is-active"))} data-favorites-count={count.to_string()} aria-pressed={active.to_string()} aria-label={format!("Lọc cây yêu thích, {count} mẫu")} onclick={Callback::from(move |_:MouseEvent|filter.set(if active {"all"} else {"favorites"}))}><span aria-hidden="true">{"♥"}</span>{format!("Yêu thích · {count}")}</button>}
                                            }}
                                        </div>
                                        {choices("species","Kiểu cành & lá kim",SPECIES,draft.species,&draft,&history,Some(&favorites),false)}
                                        <p id="species-result" class="species-result" role="status" aria-atomic="true">{if matching==0 {
                                            if *species_filter=="favorites" && favorites_empty {"Chưa thấy cây yêu thích nào. Chạm ♡ trên một mẫu cây để giữ lại nhé.".to_string()}
                                            else if *species_filter=="favorites" {"Chưa thấy cây yêu thích nào khớp tìm kiếm. Thử tên khác hoặc chọn Tất cả nhé.".to_string()}
                                            else {"Chưa thấy cây phù hợp. Thử tên khác hoặc chọn Tất cả nhé.".to_string()}
                                        } else {format!("{matching} mẫu cây trong vườn ươm")}}</p>
                                    </div>
                                    <p class="decor-species-note" aria-live="polite">{match draft.species {
                                        1=>"Fraser · Abies fraseri. Kim ngắn cong lên, mặt dưới ánh bạc, cành xếp tầng hướng lên.",
                                        2=>"Vân sam Na Uy · Picea abies. Kim ngắn tỏa quanh nhánh, cành con rủ mềm xuống.",
                                        3=>"Vân sam xanh · Picea pungens. Kim cứng nhọn tỏa tròn, sắc xanh bạc tự nhiên.",
                                        4=>"Scots · Pinus sylvestris. Lá mọc từng đôi, hơi xoắn, thành cụm ở đầu nhánh.",
                                        5=>"Thông trắng · Pinus strobus. Mỗi chùm năm lá dài mảnh, uốn nhẹ như lông vũ.",
                                        0=>"Nordmann · Abies nordmanniana. Lá dẹt xếp hai bên nhánh, xanh bóng với mặt dưới ánh bạc.",
                                        6..=11=>"Nhóm linh sam: mỗi mẫu có độ xòe, hướng cành, chiều dài lá và màu tự nhiên riêng. Hình cây là bản cách điệu, không phải mô hình nhận diện thực vật.",
                                        12..=16=>"Nhóm vân sam: kim ngắn tỏa quanh nhánh, thay đổi độ rủ và độ rộng tán theo mẫu. Thử màu tự nhiên để thấy rõ khác biệt.",
                                        17..=20=>"Nhóm thông chùm: kim dài, độ cong và số lá mỗi chùm riêng. Máy yếu dùng ít cụm hơn để giữ chuyển động nhẹ.",
                                        _=>"Nhóm tán mềm: nhánh nhẹ, kim mảnh và đầu cành rủ. Xoay cây để xem độ sâu của từng tầng lá.",
                                    }}</p>
                                    {choices("foliage","Sắc lá",FOLIAGE,draft.foliage,&draft,&history,None,true)}
                                    {slider("density","Độ đầy của tán lá",draft.density,45,100,&draft,&history)}
                                    <label class="winter-check"><input type="checkbox" id="decor-frost" checked={draft.frost} onchange={{let draft=draft.clone();let history=history.clone();Callback::from(move |_:Event|{let mut d=(*draft).clone();d.frost = !d.frost;remember(&draft,&history,d);})}}/>{"Phủ tuyết lên đầu cành"}</label>
                                    <p class="decor-detail-note"><span>{"❧"}</span>{"Cành phân nhánh và từng lá kim có gân, đầu lá cùng sắc độ riêng. Thử đổi loại tán rồi xoay cây để nhìn gần hơn."}</p>
                                </>},
                                2=>html!{<>
                                    {choices("lights","Bảng màu dây LED",LIGHTS,draft.lights,&draft,&history,None,false)}
                                    if draft.lights<6 {{choices("light_motion","Nhịp sáng",LIGHT_MOTIONS,draft.light_motion,&draft,&history,None,true)}{slider("brightness","Độ sáng của đèn",draft.brightness,25,100,&draft,&history)}}
                                </>},
                                3=>html!{<>
                                    {choices("ornaments","Bộ đồ trang trí",ORNAMENTS,draft.ornaments,&draft,&history,None,false)}
                                    if draft.ornaments<6 {{slider("ornament_count","Số món nhỏ trên cành",draft.ornament_count,12,60,&draft,&history)}}
                                    {choices("garland","Một vòng dây duyên dáng",GARLANDS,draft.garland,&draft,&history,None,true)}
                                    <fieldset class="decor-choice-group"><legend>{"Món nhỏ làm bằng tay · chọn nhiều"}</legend><div class="winter-accents">
                                        {for ACCENTS.iter().enumerate().map(|(i,name)|{
                                            let active=draft.accents & (1<<i)!=0;
                                            let draft=draft.clone();
                                            let history=history.clone();
                                            let onchange=Callback::from(move |_:Event|{let mut d=(*draft).clone();d.accents^=1<<i;remember(&draft,&history,d);});
                                            html!{<label class="winter-check"><input id={format!("accent-{i}")} type="checkbox" {onchange} checked={active}/><span aria-hidden="true">{["🎀","🔔","❄","🍪","🧸","🕯","🌰","🍒","🪽","🏠"][i]}</span>{*name}</label>}
                                        })}
                                    </div></fieldset>
                                    <button type="button" class="winter-link" data-winter-open="memories">{"Kẹp ảnh, treo thư và viết điều ước ›"}</button>
                                </>},
                                4=>html!{<>
                                    {choices("topper","Điểm sáng trên đỉnh",TOPPERS,draft.topper,&draft,&history,None,false)}
                                    <p class="decor-detail-note"><span>{"✦"}</span>{"Điều ước của cậu sẽ ở đây, cao hơn một chút và sáng hơn một chút."}</p>
                                </>},
                                _=>html!{<>
                                    <div class="decor-name-field"><label for="decor-tree-name">{"Gọi cây của mình là…"}</label><input id="decor-tree-name" type="text" maxlength="40" value={draft.name.clone()} oninput={name_input} placeholder="Một mùa lấp lánh" autocomplete="off" aria-invalid={(!name_valid).to_string()} aria-describedby="decor-name-hint"/><small id="decor-name-hint">{if name_valid {"Một cái tên nhỏ, một kỷ niệm rất riêng."}else{"Đặt cho cây một cái tên trước khi mang vào phòng nhé."}}</small></div>
                                    {choices("base","Đặt cây vào đâu nhỉ?",BASES,draft.base,&draft,&history,None,false)}
                                    {choices("skirt","Dưới chân cây",SKIRTS,draft.skirt,&draft,&history,None,true)}
                                    <label class="decor-snow-toggle"><span><strong>{"Một chút tuyết rơi"}</strong><small>{"Để mùa đông ghé qua thật khẽ"}</small></span><input id="decor-snow" type="checkbox" checked={draft.snow} onchange={snow_change}/><i aria-hidden="true"></i></label>
                                    <div class="decor-finished-note"><span>{"✧"}</span><p>{"Cây sẽ được giữ trên trình duyệt này. Cậu có thể trang trí lại bất cứ lúc nào trong phòng."}</p></div>
                                </>},
                            }}
                            </div>
                            </fieldset>
                        </div>
                    </section>
                </div>
                <footer class="decor-footer"><div class="decor-footer-note"><span>{"✦"}</span><p>{"Làm từng chút một."}<small>{"Không có cây nào giống cây của cậu."}</small></p></div><div class="decor-navigation"><button id="decor-back" class="decor-back" type="button" onclick={back} disabled={*step==0 || *finishing}>{"←"}<span>{"Quay lại"}</span></button><button id="decor-next" class="decor-next" type="button" onclick={next} disabled={*finishing || (*step==5 && !name_valid)}>{if *finishing {"Đang gói phép màu…"}else{["Chọn tán lá","Mắc dây đèn","Treo đồ trang trí","Trang trí đỉnh","Ngắm thành quả","Mang cây vào phòng"][*step]}}<span aria-hidden="true">{if *step==5 {"✦"}else{"→"}}</span></button></div></footer>
            </div>
        </dialog>
    }
}
