use super::{
    controls::{choices, slider, ChoiceLayout},
    species::species_panel,
    state::StudioState,
};
use crate::tree_design::{
    ACCENTS, BASES, GARLANDS, LIGHTS, LIGHT_MOTIONS, ORNAMENTS, SHAPES, SKIRTS, THEMES, TOPPERS,
};
use web_sys::HtmlInputElement;
use yew::prelude::*;

pub(super) fn step_body(step: usize, state: &StudioState) -> Html {
    match step {
        0 => html! {<>
            {choices("shape","Dáng cây của bạn",SHAPES,state.draft.shape,state,ChoiceLayout::WithIcon)}
            <div class="decor-inspiration"><p>{"Phối màu cây và căn phòng"}</p><div>{for THEMES.iter().enumerate().map(|(i,label)|{
                let selected = state.draft.theme == i as u8;
                let onclick = {
                    let state = (*state).clone();
                    Callback::from(move |_: MouseEvent| state.edit(|d| d.apply_theme(i as u8)))
                };
                html!{<button type="button" data-theme={i.to_string()} aria-pressed={selected.to_string()} class={format!("decor-preset decor-preset-{i}")} {onclick}><span aria-hidden="true"></span>{*label}</button>}
            })}</div><small>{"Bộ phối thay màu lá, đèn và đồ treo. Cậu vẫn có thể đổi từng món ở các bước sau."}</small></div>
        </>},
        1 => species_panel(state),
        2 => html! {<>
            {choices("lights","Bảng màu dây LED",LIGHTS,state.draft.lights,state,ChoiceLayout::WithIcon)}
            if state.draft.lights<6 {{choices("light_motion","Nhịp sáng",LIGHT_MOTIONS,state.draft.light_motion,state,ChoiceLayout::Compact)}{slider("brightness","Độ sáng của đèn",state.draft.brightness,25,100,state)}}
        </>},
        3 => html! {<>
            {choices("ornaments","Bộ đồ trang trí",ORNAMENTS,state.draft.ornaments,state,ChoiceLayout::WithIcon)}
            if state.draft.ornaments<6 {{slider("ornament_count","Số món nhỏ trên cành",state.draft.ornament_count,12,60,state)}}
            {choices("garland","Một vòng dây duyên dáng",GARLANDS,state.draft.garland,state,ChoiceLayout::Compact)}
            <fieldset class="decor-choice-group"><legend>{"Món nhỏ làm bằng tay · chọn nhiều"}</legend><div class="winter-accents">
                {for ACCENTS.iter().enumerate().map(|(i,name)|{
                    let active = state.draft.accents & (1<<i) != 0;
                    let onchange = {
                        let state = (*state).clone();
                        Callback::from(move |_: Event| state.edit(|d| d.accents ^= 1<<i))
                    };
                    html!{<label class="winter-check"><input id={format!("accent-{i}")} type="checkbox" {onchange} checked={active}/><span aria-hidden="true">{["🎀","🔔","❄","🍪","🧸","🕯","🌰","🍒","🪽","🏠"][i]}</span>{*name}</label>}
                })}
            </div></fieldset>
            <button type="button" class="winter-link" data-winter-open="memories">{"Kẹp ảnh, treo thư và viết điều ước ›"}</button>
        </>},
        4 => html! {<>
            {choices("topper","Điểm sáng trên đỉnh",TOPPERS,state.draft.topper,state,ChoiceLayout::WithIcon)}
            <p class="decor-detail-note"><span>{"✦"}</span>{"Điều ước của cậu sẽ ở đây, cao hơn một chút và sáng hơn một chút."}</p>
        </>},
        _ => {
            let name_valid = !state.draft.name.trim().is_empty();
            let name_input = {
                let state = (*state).clone();
                Callback::from(move |e: InputEvent| {
                    if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                        state.set_name(&input.value());
                    }
                })
            };
            let snow_change = {
                let state = (*state).clone();
                Callback::from(move |e: Event| {
                    if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                        state.edit(|d| d.snow = input.checked());
                    }
                })
            };
            html! {<>
                <div class="decor-name-field"><label for="decor-tree-name">{"Gọi cây của mình là…"}</label><input id="decor-tree-name" type="text" maxlength="40" value={state.draft.name.clone()} oninput={name_input} placeholder="Một mùa lấp lánh" autocomplete="off" aria-invalid={(!name_valid).to_string()} aria-describedby="decor-name-hint"/><small id="decor-name-hint">{if name_valid {"Một cái tên nhỏ, một kỷ niệm rất riêng."}else{"Đặt cho cây một cái tên trước khi mang vào phòng nhé."}}</small></div>
                {choices("base","Đặt cây vào đâu nhỉ?",BASES,state.draft.base,state,ChoiceLayout::WithIcon)}
                {choices("skirt","Dưới chân cây",SKIRTS,state.draft.skirt,state,ChoiceLayout::Compact)}
                <label class="decor-snow-toggle"><span><strong>{"Một chút tuyết rơi"}</strong><small>{"Để mùa đông ghé qua thật khẽ"}</small></span><input id="decor-snow" type="checkbox" checked={state.draft.snow} onchange={snow_change}/><i aria-hidden="true"></i></label>
                <div class="decor-finished-note"><span>{"✧"}</span><p>{"Cây sẽ được giữ trên trình duyệt này. Cậu có thể trang trí lại bất cứ lúc nào trong phòng."}</p></div>
            </>}
        }
    }
}
