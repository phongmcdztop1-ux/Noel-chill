use super::{
    data::{inspired_design, STEPS},
    panels::step_body,
    state::StudioState,
};
use yew::prelude::*;

pub(super) fn workspace_pane(state: &StudioState) -> Html {
    let undo = {
        let state = (*state).clone();
        Callback::from(move |_: MouseEvent| state.undo())
    };
    let randomize = {
        let state = (*state).clone();
        Callback::from(move |_: MouseEvent| {
            let next = inspired_design(&state.draft);
            if next != *state.draft {
                state.remember(next);
            }
        })
    };
    html! {
        <section class="decor-workspace" aria-labelledby="decor-step-title">
            <nav class="decor-steps" aria-label="Các bước trang trí cây">
                {for STEPS.iter().enumerate().map(|(i,(label,_,_,_))|{
                    let onclick = {
                        let state = (*state).clone();
                        Callback::from(move |_: MouseEvent| state.step.set(i))
                    };
                    html!{<button type="button" id={format!("decor-step-{i}")} class={classes!((i==*state.step).then_some("is-active"),(i<*state.furthest).then_some("is-complete"))} aria-label={format!("Bước {}: {label}",i+1)} aria-current={if i==*state.step {Some("step")}else{None}} disabled={i>*state.furthest || *state.finishing} {onclick}><span aria-hidden="true">{if i<*state.furthest {"✓"}else{["♠","❧","✧","♢","★","❄"][i]}}</span><small>{*label}</small></button>}
                })}
            </nav>
            <div class="decor-tools" role="group" aria-label="Công cụ xưởng trang trí">
                <p class="decor-progress" aria-live="polite">{format!("Bước {} / 6", *state.step + 1)}</p>
                <div class="decor-tools-actions">
                    <button id="decor-undo" class="decor-tool decor-undo" type="button" onclick={undo} disabled={state.history.is_empty() || *state.finishing} aria-label="Hoàn tác thay đổi vừa rồi" title="Hoàn tác thay đổi vừa rồi"><span aria-hidden="true">{"↶"}</span>{"Hoàn tác"}</button>
                    <button id="decor-random" class="decor-tool decor-random" type="button" onclick={randomize} disabled={*state.finishing} aria-label="Ngẫu nhiên cảm hứng: phối một thiết kế mới, giữ tên và bộ màu" title="Phối ngẫu nhiên, giữ tên và bộ màu"><span aria-hidden="true">{"✦"}</span>{"Ngẫu nhiên cảm hứng"}</button>
                </div>
            </div>
            <div id="decor-options" class="decor-options">
                <fieldset class="decor-fields" disabled={*state.finishing}>
                <div class="decor-section-heading" key={*state.step}><p class="decor-eyebrow">{format!("CHƯƠNG {:02} / 06",*state.step+1)}</p><h2 id="decor-step-title" tabindex="-1">{STEPS[*state.step].2}</h2><p id="decor-introduction">{STEPS[*state.step].1}</p></div>
                <div class="decor-step-body" key={*state.step}>
                {step_body(*state.step, state)}
                </div>
                </fieldset>
            </div>
        </section>
    }
}
