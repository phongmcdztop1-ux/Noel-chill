use crate::{art, config::Content, tree::MagicTree, tree_design::*, util};
use gloo_timers::callback::Timeout;
use std::{collections::HashSet, rc::Rc};
use web_sys::{HtmlDialogElement, HtmlInputElement};
use yew::prelude::*;

const STEPS: &[(&str, &str, &str, &str)] = &[
    (
        "Dáng cây",
        "Mọi điều đẹp đều bắt đầu từ một dáng hình.",
        "Chọn dáng cây",
        "Cậu thích cây thông đầy đặn, thanh mảnh hay những tầng cành xoắn ốc?",
    ),
    (
        "Tán lá",
        "Từng cành nhỏ, từng chiếc lá kim, thành một tán thông thật đầy.",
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

fn choices(
    field: &'static str,
    label: &str,
    options: &[Choice],
    selected: u8,
    draft: &UseStateHandle<TreeDesign>,
    compact: bool,
) -> Html {
    html! {
        <fieldset class={classes!("decor-choice-group", compact.then_some("is-compact"))}>
            <legend>{label}</legend>
            <div class={classes!("decor-choice-grid", format!("decor-choices-{field}"))}>
                {for options.iter().enumerate().map(|(i,(title,description,color))| {
                    let draft=draft.clone();
                    let onchange=Callback::from(move |_:Event| {let mut d=(*draft).clone();d.set_choice(field,i as u8);draft.set(d);});
                    let family = if field == "species" { match i { 0|1|6..=11=>"fir",2|3|12..=16=>"spruce",4|5|17..=20=>"pine",_=>"soft" } } else { "" };
                    html!{<label id={format!("decor-{field}-{i}-choice")} data-tree-family={family} class={classes!("decor-choice", (selected as usize==i).then_some("is-selected"))} style={format!("--choice-color:{color}")}>
                        <input type="radio" name={format!("decor-{field}")} id={format!("decor-{field}-{i}")} value={i.to_string()} checked={selected as usize==i} {onchange}/>
                        if !compact { {choice_icon(field,i,color)} }
                        <span class="decor-choice-copy"><strong>{title.to_string()}</strong>if !description.is_empty() {<small>{description.to_string()}</small>}</span>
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
) -> Html {
    let draft = draft.clone();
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
                draft.set(d);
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
    let species_filter = use_state_eq(|| "all");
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
        Callback::from(move |e: Event| {
            if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
                let mut d = (*draft).clone();
                d.snow = i.checked();
                draft.set(d);
            }
        })
    };
    let empty = use_memo((), |_| Rc::new(HashSet::new()));
    let name_valid = !draft.name.trim().is_empty();
    let query = search.trim().to_lowercase();
    let matching = SPECIES
        .iter()
        .enumerate()
        .filter(|(i, (name, description, _))| {
            let family = match i {
                0 | 1 | 6..=11 => "fir",
                2 | 3 | 12..=16 => "spruce",
                4 | 5 | 17..=20 => "pine",
                _ => "soft",
            };
            (*species_filter == "all" || *species_filter == family)
                && format!("{name} {description}")
                    .to_lowercase()
                    .contains(&query)
        })
        .count();
    let search_input = {
        let search = search.clone();
        Callback::from(move |e: InputEvent| {
            if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                search.set(input.value());
            }
        })
    };
    let hidden_species = SPECIES
        .iter()
        .enumerate()
        .filter(|(_, (name, description, _))| {
            !format!("{name} {description}")
                .to_lowercase()
                .contains(&query)
        })
        .map(|(i, _)| format!(".decor-species-library #decor-species-{i}-choice{{display:none}}"))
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
                        <div id="decor-options" class="decor-options">
                            <fieldset class="decor-fields" disabled={*finishing}>
                            <div class="decor-section-heading" key={*step}><p class="decor-eyebrow">{format!("CHƯƠNG {:02} / 06",*step+1)}</p><h2 id="decor-step-title" tabindex="-1">{STEPS[*step].2}</h2><p id="decor-introduction">{STEPS[*step].1}</p></div>
                            {match *step {
                                0=>html!{<>
                                    {choices("shape","Dáng cây của bạn",SHAPES,draft.shape,&draft,false)}
                                    <div class="decor-inspiration"><p>{"Phối màu cây và căn phòng"}</p><div>{for THEMES.iter().enumerate().map(|(i,label)|{
                                        let draft=draft.clone();let selected=draft.theme==i as u8;
                                        let onclick=Callback::from(move |_:MouseEvent|{let mut d=(*draft).clone();d.apply_theme(i as u8);draft.set(d);});
                                        html!{<button type="button" data-theme={i.to_string()} aria-pressed={selected.to_string()} class={format!("decor-preset decor-preset-{i}")} {onclick}><span aria-hidden="true"></span>{*label}</button>}
                                    })}</div><small>{"Bộ phối thay màu lá, đèn và đồ treo. Cậu vẫn có thể đổi từng món ở các bước sau."}</small></div>
                                </>},
                                1=>html!{<>
                                    <p class="decor-collection-heading">{format!("Bộ sưu tập {} loại cây", SPECIES.len())}<small>{"Chọn một loài, rồi phối cùng bốn dáng cây. Các mẫu được cách điệu cho thiệp Noel."}</small></p>
                                    <div class="decor-species-library" data-species-filter={*species_filter}>
                                        <label class="species-search" for="decor-species-search">{"Tìm trong vườn ươm"}<input id="decor-species-search" type="search" maxlength="80" placeholder="Nordmann, Fraser, thông…" value={(*search).clone()} oninput={search_input}/></label>
                                        <style>{hidden_species}</style>
                                        <div class="decor-species-filters" role="group" aria-label="Lọc nhóm cây">
                                            {for [("all","Tất cả · 24"),("fir","Linh sam · 8"),("spruce","Vân sam · 7"),("pine","Thông chùm · 6"),("soft","Tán mềm · 3")].into_iter().map(|(value,label)|{
                                                let filter=species_filter.clone();
                                                let active=*filter==value;
                                                html!{<button type="button" aria-pressed={active.to_string()} onclick={Callback::from(move |_:MouseEvent|filter.set(value))}>{label}</button>}
                                            })}
                                        </div>
                                        {choices("species","Kiểu cành & lá kim",SPECIES,draft.species,&draft,false)}
                                        <p class="species-result" role="status">{if matching==0 {"Chưa thấy cây phù hợp. Thử tên khác hoặc chọn Tất cả nhé.".to_string()} else {format!("{matching} mẫu cây trong vườn ươm")}}</p>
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
                                    {choices("foliage","Sắc lá",FOLIAGE,draft.foliage,&draft,true)}
                                    {slider("density","Độ đầy của tán lá",draft.density,45,100,&draft)}
                                    <label class="winter-check"><input type="checkbox" id="decor-frost" checked={draft.frost} onchange={{let draft=draft.clone();Callback::from(move |_:Event|{let mut d=(*draft).clone();d.frost = !d.frost;draft.set(d);})}}/>{"Phủ tuyết lên đầu cành"}</label>
                                    <p class="decor-detail-note"><span>{"❧"}</span>{"Cành phân nhánh và từng lá kim có gân, đầu lá cùng sắc độ riêng. Thử đổi loại tán rồi xoay cây để nhìn gần hơn."}</p>
                                </>},
                                2=>html!{<>
                                    {choices("lights","Bảng màu dây LED",LIGHTS,draft.lights,&draft,false)}
                                    if draft.lights<6 {{choices("light_motion","Nhịp sáng",LIGHT_MOTIONS,draft.light_motion,&draft,true)}{slider("brightness","Độ sáng của đèn",draft.brightness,25,100,&draft)}}
                                </>},
                                3=>html!{<>
                                    {choices("ornaments","Bộ đồ trang trí",ORNAMENTS,draft.ornaments,&draft,false)}
                                    if draft.ornaments<6 {{slider("ornament_count","Số món nhỏ trên cành",draft.ornament_count,12,60,&draft)}}
                                    {choices("garland","Một vòng dây duyên dáng",GARLANDS,draft.garland,&draft,true)}
                                    <fieldset class="decor-choice-group"><legend>{"Món nhỏ làm bằng tay · chọn nhiều"}</legend><div class="winter-accents">
                                        {for ACCENTS.iter().enumerate().map(|(i,name)|{
                                            let active=draft.accents & (1<<i)!=0;
                                            let draft=draft.clone();
                                            let onchange=Callback::from(move |_:Event|{let mut d=(*draft).clone();d.accents^=1<<i;draft.set(d);});
                                            html!{<label class="winter-check"><input id={format!("accent-{i}")} type="checkbox" {onchange} checked={active}/><span aria-hidden="true">{["🎀","🔔","❄","🍪","🧸","🕯","🌰","🍒","🪽","🏠"][i]}</span>{*name}</label>}
                                        })}
                                    </div></fieldset>
                                    <button type="button" class="winter-link" data-winter-open="memories">{"Kẹp ảnh, treo thư và viết điều ước ›"}</button>
                                </>},
                                4=>html!{<>
                                    {choices("topper","Điểm sáng trên đỉnh",TOPPERS,draft.topper,&draft,false)}
                                    <p class="decor-detail-note"><span>{"✦"}</span>{"Điều ước của cậu sẽ ở đây, cao hơn một chút và sáng hơn một chút."}</p>
                                </>},
                                _=>html!{<>
                                    <div class="decor-name-field"><label for="decor-tree-name">{"Gọi cây của mình là…"}</label><input id="decor-tree-name" type="text" maxlength="40" value={draft.name.clone()} oninput={name_input} placeholder="Một mùa lấp lánh" autocomplete="off" aria-invalid={(!name_valid).to_string()} aria-describedby="decor-name-hint"/><small id="decor-name-hint">{if name_valid {"Một cái tên nhỏ, một kỷ niệm rất riêng."}else{"Đặt cho cây một cái tên trước khi mang vào phòng nhé."}}</small></div>
                                    {choices("base","Đặt cây vào đâu nhỉ?",BASES,draft.base,&draft,false)}
                                    {choices("skirt","Dưới chân cây",SKIRTS,draft.skirt,&draft,true)}
                                    <label class="decor-snow-toggle"><span><strong>{"Một chút tuyết rơi"}</strong><small>{"Để mùa đông ghé qua thật khẽ"}</small></span><input id="decor-snow" type="checkbox" checked={draft.snow} onchange={snow_change}/><i aria-hidden="true"></i></label>
                                    <div class="decor-finished-note"><span>{"✧"}</span><p>{"Cây sẽ được giữ trên trình duyệt này. Cậu có thể trang trí lại bất cứ lúc nào trong phòng."}</p></div>
                                </>},
                            }}
                            </fieldset>
                        </div>
                    </section>
                </div>
                <footer class="decor-footer"><div class="decor-footer-note"><span>{"✦"}</span><p>{"Làm từng chút một."}<small>{"Không có cây nào giống cây của cậu."}</small></p></div><div class="decor-navigation"><button id="decor-back" class="decor-back" type="button" onclick={back} disabled={*step==0 || *finishing}>{"←"}<span>{"Quay lại"}</span></button><button id="decor-next" class="decor-next" type="button" onclick={next} disabled={*finishing || (*step==5 && !name_valid)}>{if *finishing {"Đang gói phép màu…"}else{["Chọn tán lá","Mắc dây đèn","Treo đồ trang trí","Trang trí đỉnh","Ngắm thành quả","Mang cây vào phòng"][*step]}}<span aria-hidden="true">{if *step==5 {"✦"}else{"→"}}</span></button></div></footer>
            </div>
        </dialog>
    }
}
