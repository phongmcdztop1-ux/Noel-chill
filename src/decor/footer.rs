use super::state::StudioState;
use crate::{tree_design::TreeDesign, util};
use gloo_timers::callback::Timeout;
use yew::prelude::*;

pub(super) fn footer_pane(state: &StudioState, onapply: &Callback<TreeDesign>) -> Html {
    let name_valid = !state.draft.name.trim().is_empty();
    let back = {
        let state = (*state).clone();
        Callback::from(move |_: MouseEvent| state.step.set((*state.step).saturating_sub(1)))
    };
    let next = {
        let state = (*state).clone();
        let onapply = (*onapply).clone();
        Callback::from(move |_: MouseEvent| {
            if *state.finishing {
                return;
            }
            if *state.step < 5 {
                let n = *state.step + 1;
                state.step.set(n);
                state.furthest.set((*state.furthest).max(n));
            } else {
                let mut design = state.draft_copy();
                design.name = design.name.trim().to_string();
                if TreeDesign::decode(&design.encode()).is_err() {
                    util::focus_id("decor-tree-name");
                    return;
                }
                state.finishing.set(true);
                let onapply = onapply.clone();
                *state.timer.borrow_mut() = Some(Timeout::new(
                    if util::reduced_motion() { 0 } else { 1700 },
                    move || onapply.emit(design),
                ));
            }
        })
    };
    html! {
        <footer class="decor-footer"><div class="decor-footer-note"><span>{"✦"}</span><p>{"Làm từng chút một."}<small>{"Không có cây nào giống cây của cậu."}</small></p></div><div class="decor-navigation"><button id="decor-card-open" class="decor-card-open" type="button" aria-label="Tạo card cây thông kỷ niệm" aria-haspopup="dialog" aria-controls="tree-card-dialog" title="Tạo card cây thông" disabled={*state.finishing}><span aria-hidden="true">{"✦"}</span><span class="decor-card-open-label">{"Tạo card"}</span></button><button id="decor-back" class="decor-back" type="button" onclick={back} disabled={*state.step==0 || *state.finishing}>{"←"}<span>{"Quay lại"}</span></button><button id="decor-next" class="decor-next" type="button" onclick={next} disabled={*state.finishing || (*state.step==5 && !name_valid)}>{if *state.finishing {"Đang gói phép màu…"}else{["Chọn tán lá","Mắc dây đèn","Treo đồ trang trí","Trang trí đỉnh","Ngắm thành quả","Mang cây vào phòng"][*state.step]}}<span aria-hidden="true">{if *state.step==5 {"✦"}else{"→"}}</span></button></div></footer>
    }
}
