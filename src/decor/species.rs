use super::{
    controls::{choices, slider, ChoiceLayout},
    state::StudioState,
};
use crate::tree_design::{
    normalize_search, species_family, species_matches, FOLIAGE, SHAPES, SPECIES,
};
use web_sys::HtmlInputElement;
use yew::prelude::*;

pub(super) fn species_panel(state: &StudioState) -> Html {
    let query = normalize_search(&state.search);
    let favorites_empty = state.favorites.is_empty();
    let visible_species = |i: usize| -> bool {
        let family = species_family(i);
        let passes_filter = match *state.species_filter {
            "all" => true,
            "favorites" => state.favorites.contains(&i),
            other => other == family,
        };
        passes_filter && species_matches(i, &query)
    };
    let matching = (0..SPECIES.len()).filter(|i| visible_species(*i)).count();
    let search_input = {
        let state = (*state).clone();
        Callback::from(move |e: InputEvent| {
            if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                state.search.set(input.value());
            }
        })
    };
    let hidden_species = (0..SPECIES.len())
        .filter(|i| !visible_species(*i))
        .map(|i| format!(".decor-species-library #decor-species-{i}-choice{{display:none}}"))
        .collect::<String>();
    let frost_change = {
        let state = (*state).clone();
        Callback::from(move |_: Event| {
            state.edit(|d| d.frost = !d.frost);
        })
    };
    html! {<>
        <p class="decor-collection-heading">{format!("Bộ sưu tập {} loại cây", SPECIES.len())}<small>{format!("Phối mỗi loài với {} dáng cây. Các mẫu được cách điệu cho thiệp Noel.", SHAPES.len())}</small></p>
        <div class="decor-species-library" data-species-filter={*state.species_filter}>
            <label class="species-search" for="decor-species-search">{"Tìm trong vườn ươm"}<input id="decor-species-search" type="search" maxlength="80" aria-describedby="species-result" placeholder="Nordmann, Fraser, vân sam, không dấu…" value={(*state.search).clone()} oninput={search_input}/></label>
            <style>{hidden_species}</style>
            <div class="decor-species-filters" role="group" aria-label="Lọc nhóm cây">
                {for [("all","Tất cả · 24"),("fir","Linh sam · 8"),("spruce","Vân sam · 7"),("pine","Thông chùm · 6"),("soft","Tán mềm · 3")].into_iter().map(|(value,label)|{
                    let active = *state.species_filter == value;
                    let onclick = {
                        let state = (*state).clone();
                        Callback::from(move |_: MouseEvent| state.species_filter.set(value))
                    };
                    html!{<button type="button" data-tree-family={value} aria-pressed={active.to_string()} {onclick}>{label}</button>}
                })}
                {{
                    let active = *state.species_filter == "favorites";
                    let count = state.favorites.len();
                    let onclick = {
                        let state = (*state).clone();
                        let next_filter = if active {"all"} else {"favorites"};
                        Callback::from(move |_: MouseEvent| state.species_filter.set(next_filter))
                    };
                    html!{<button type="button" id="decor-species-favorites-filter" class={classes!("decor-favorites-filter",active.then_some("is-active"))} data-favorites-count={count.to_string()} aria-pressed={active.to_string()} aria-label={format!("Lọc cây yêu thích, {count} mẫu")} {onclick}><span aria-hidden="true">{"♥"}</span>{format!("Yêu thích · {count}")}</button>}
                }}
            </div>
            {choices("species","Kiểu cành & lá kim",SPECIES,state.draft.species,state,ChoiceLayout::WithIcon)}
            <p id="species-result" class="species-result" role="status" aria-atomic="true">{if matching==0 {
                if *state.species_filter=="favorites" && favorites_empty {"Chưa thấy cây yêu thích nào. Chạm ♡ trên một mẫu cây để giữ lại nhé.".to_string()}
                else if *state.species_filter=="favorites" {"Chưa thấy cây yêu thích nào khớp tìm kiếm. Thử tên khác hoặc chọn Tất cả nhé.".to_string()}
                else {"Chưa thấy cây phù hợp. Thử tên khác hoặc chọn Tất cả nhé.".to_string()}
            } else {format!("{matching} mẫu cây trong vườn ươm")}}</p>
        </div>
        <p class="decor-species-note" aria-live="polite">{match state.draft.species {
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
        {choices("foliage","Sắc lá",FOLIAGE,state.draft.foliage,state,ChoiceLayout::Compact)}
        {slider("density","Độ đầy của tán lá",state.draft.density,45,100,state)}
        <label class="winter-check"><input type="checkbox" id="decor-frost" checked={state.draft.frost} onchange={frost_change}/>{"Phủ tuyết lên đầu cành"}</label>
        <p class="decor-detail-note"><span>{"❧"}</span>{"Cành phân nhánh và từng lá kim có gân, đầu lá cùng sắc độ riêng. Thử đổi loại tán rồi xoay cây để nhìn gần hơn."}</p>
    </>}
}
