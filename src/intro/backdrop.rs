use yew::prelude::*;

pub(super) fn snowflake_row(border_index: usize) -> Html {
    html! {
        {
            for (0..14).map(|i| {
                let bottom = match i % 3 { 0 => -17, 1 => -36, _ => -5 };
                let size = 70 + ((i * 17 + border_index * 11) % 56);
                let opacity = 0.24 + (i % 5) as f64 * 0.13;
                let rotation = i * 23;
                let left = (i as f64) * 8.0 - 3.0;
                html! {
                    <svg viewBox="0 0 100 100" style={format!("left:{}%;bottom:{}px;--flake-size:{}px;--flake-opacity:{};--flake-rotation:{}deg", left, bottom, size, opacity, rotation)}>
                        <use href="#snowflake"/>
                    </svg>
                }
            })
        }
    }
}
