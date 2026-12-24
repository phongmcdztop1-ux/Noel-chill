use super::{icons::choice_icon, state::StudioState};
use crate::tree_design::{species_family, Choice};
use web_sys::HtmlInputElement;
use yew::prelude::*;

/// How choice cards present themselves inside a step.
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum ChoiceLayout {
    WithIcon,
    Compact,
}

pub(super) fn choices(
    field: &'static str,
    label: &str,
    options: &[Choice],
    selected: u8,
    state: &StudioState,
    layout: ChoiceLayout,
) -> Html {
    html! {
        <fieldset class={classes!("decor-choice-group", (layout == ChoiceLayout::Compact).then_some("is-compact"))}>
            <legend>{label}</legend>
            <div class={classes!("decor-choice-grid", format!("decor-choices-{field}"))}>
                {for options.iter().enumerate().map(|(i,(title,description,color))| {
                    let onchange = {
                        let state = (*state).clone();
                        Callback::from(move |_: Event| {
                            state.edit(|d| d.set_choice(field, i as u8));
                        })
                    };
                    let family = if field == "species" { species_family(i) } else { "" };
                    let heart = if field == "species" {
                        let active = state.favorites.contains(&i);
                        let state = (*state).clone();
                        let onclick = Callback::from(move |e: MouseEvent| {
                            // The heart sits inside the label: never let it tick the radio.
                            e.prevent_default();
                            e.stop_propagation();
                            state.toggle_favorite(i);
                        });
                        Some(html!{<button type="button" id={format!("decor-favorite-{i}")} data-species-index={i.to_string()} class={classes!("decor-favorite", active.then_some("is-favorite"))} aria-pressed={active.to_string()} aria-label={format!("{} {}", if active {"Bỏ yêu thích"} else {"Yêu thích"}, title)} title={if active {"Bỏ khỏi yêu thích"} else {"Thêm vào yêu thích"}} {onclick}><span aria-hidden="true">{if active {"♥"} else {"♡"}}</span></button>})
                    } else {
                        None
                    };
                    html!{<label id={format!("decor-{field}-{i}-choice")} data-tree-family={family} class={classes!("decor-choice", (selected as usize==i).then_some("is-selected"))} style={format!("--choice-color:{color}")}>
                        <input type="radio" name={format!("decor-{field}")} id={format!("decor-{field}-{i}")} value={i.to_string()} checked={selected as usize==i} {onchange}/>
                        if layout == ChoiceLayout::WithIcon { {choice_icon(field,i,color)} }
                        <span class="decor-choice-copy"><strong>{title.to_string()}</strong>if !description.is_empty() {<small>{description.to_string()}</small>}</span>
                        if let Some(heart) = heart { {heart} }
                        <span class="decor-choice-check" aria-hidden="true">{"✓"}</span>
                    </label>}
                })}
            </div>
        </fieldset>
    }
}

pub(super) fn slider(
    field: &'static str,
    label: &str,
    value: u8,
    min: u8,
    max: u8,
    state: &StudioState,
) -> Html {
    let state = (*state).clone();
    let oninput = Callback::from(move |e: InputEvent| {
        if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
            if let Ok(value) = input.value().parse::<u8>() {
                state.edit_if_changed(|d| match field {
                    "density" => d.density = value.clamp(45, 100),
                    "brightness" => d.brightness = value.clamp(25, 100),
                    "ornament_count" => d.ornament_count = value.clamp(12, 60),
                    _ => (),
                });
            }
        }
    });
    html! {<div class="decor-slider"><label for={format!("decor-{field}")}>{label}<output for={format!("decor-{field}")}>{if field=="ornament_count" {value.to_string()} else {format!("{value}%")}}</output></label><input id={format!("decor-{field}")} type="range" min={min.to_string()} max={max.to_string()} value={value.to_string()} step="1" {oninput}/></div>}
}
