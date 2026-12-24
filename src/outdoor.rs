use crate::config::Content;
use std::rc::Rc;
use yew::prelude::*;

#[derive(Properties, PartialEq)]
pub struct OutdoorProps {
    pub onback: Callback<()>,
    pub entering: bool,
    pub leaving: bool,
    pub content: Rc<Content>,
}

/// The snowy garden beyond the room door. Static art and controls are rendered
/// in Rust/Yew; `assets/outdoor.js` mounts the aurora, snowfall, snowman studio,
/// snowball game and star hunt onto these stable hooks.
#[function_component]
pub fn Outdoor(props: &OutdoorProps) -> Html {
    let back = props.onback.reform(|_: MouseEvent| ());
    let star_positions = [
        "6%;26%", "20%;36%", "35%;23%", "66%;25%", "81%;35%", "94%;56%",
    ];
    html! {
        <section
            id="outdoor"
            class={classes!("scene", "scene-outdoor", if props.entering { "is-entering" } else { "" }, if props.leaving { "is-leaving" } else { "" })}
            aria-labelledby="outdoor-title"
        >
            <div class="outdoor-sky" aria-hidden="true">
                <div class="outdoor-sky-fallback"></div>
                <canvas id="aurora-canvas" class="aurora-canvas" aria-hidden="true"></canvas>
                <span class="outdoor-moon"></span>
                <span class="outdoor-moon-halo"></span>
            </div>
            <div class="outdoor-landscape" aria-hidden="true">
                <img src="./assets/outdoor-landscape.svg" alt="" width="1600" height="900" decoding="async" draggable="false" />
            </div>
            <canvas id="outdoor-fx" class="outdoor-fx" aria-hidden="true"></canvas>
            <div class="outdoor-wishes-sky" aria-hidden="true"></div>

            <header class="site-header outdoor-header">
                <button class="wordmark" type="button" onclick={back.clone()} aria-label="Noël — trở lại căn phòng">{"noël"}<span>{"."}</span></button>
                <div class="outdoor-weather" aria-hidden="true">
                    <span class="outdoor-weather-chip"><i></i>{"Đêm tuyết · -3°C"}</span>
                    <span class="outdoor-weather-chip is-aurora"><i></i>{"Cực quang KP 5"}</span>
                </div>
                <button id="outdoor-back" class="pill-button outdoor-back" type="button" onclick={back.clone()} aria-label="Trở lại căn phòng ấm">
                    <span aria-hidden="true">{"←"}</span>{"Về căn phòng ấm"}
                </button>
            </header>

            <div class="outdoor-hero">
                <p class="eyebrow">{"BƯỚC QUA CÁNH CỬA · MỘT ĐÊM TRỜI TUYẾT"}</p>
                <h1 id="outdoor-title">{"Ra ngoài ngắm cực quang, cùng Tiny đắp người tuyết."}</h1>
                <p class="outdoor-hero-copy">
                    {format!("Trời đêm nay lạnh nhưng sáng lắm, {}. Cực quang đang nhảy múa trên rặng thông, ngoài kia có một khoảng sân tuyết đang chờ bàn tay cậu.", props.content.recipient)}
                </p>
                <div class="outdoor-hero-chips" aria-label="Những điều có thể làm ngoài trời">
                    <span class="outdoor-hero-chip"><i aria-hidden="true">{"☃"}</i>{"Đắp người tuyết 3D"}</span>
                    <span class="outdoor-hero-chip"><i aria-hidden="true">{"✧"}</i>{"Săn 6 ngôi sao ẩn"}</span>
                    <span class="outdoor-hero-chip"><i aria-hidden="true">{"❄"}</i>{"Ném tuyết trúng đèn"}</span>
                </div>
            </div>

            <div class="outdoor-star-hunt" role="group" aria-label="Săn sáu ngôi sao lấp lánh trong cảnh tuyết">
                { for star_positions.iter().enumerate().map(|(i, position)| {
                    let (x, y) = position.split_once(';').unwrap_or(("50%", "50%"));
                    html! {
                        <button
                            type="button"
                            class="outdoor-hidden-star"
                            data-star={i.to_string()}
                            aria-label={format!("Ngôi sao ẩn thứ {}", i + 1)}
                            aria-pressed="false"
                            style={format!("--star-x:{x};--star-y:{y}")}
                        ><span aria-hidden="true">{"✦"}</span></button>
                    }
                }) }
            </div>

            <div class="outdoor-content">
                <div class="outdoor-games-grid">
                    <section class="outdoor-card snowman-card" aria-labelledby="snowman-section-title">
                        <div class="outdoor-card-heading">
                            <p class="eyebrow">{"XƯỞNG TUYẾT NGOÀI TRỜI"}</p>
                            <h2 id="snowman-section-title">{"Đắp một người tuyết từ từng nét tuyết"}</h2>
                            <p>{"Chọn dáng, mũ, khăn và phụ kiện. Kéo trên khung để xoay 360°, rồi lưu ảnh mang về."}</p>
                        </div>
                        <snowman-studio id="snowman-studio"></snowman-studio>
                    </section>

                    <div class="outdoor-side-games">
                        <section class="outdoor-card snowball-card" aria-labelledby="snowball-section-title">
                            <div class="outdoor-card-heading">
                                <p class="eyebrow">{"TRÒ CHƠI TRONG SÂN"}</p>
                                <h2 id="snowball-section-title">{"Ném tuyết trúng đèn lồng"}</h2>
                            </div>
                            <div id="snowball-game" class="snowball-game"></div>
                        </section>

                        <section class="outdoor-card aurora-wish-card" id="aurora-wish" aria-labelledby="wish-section-title">
                            <div class="outdoor-card-heading">
                                <p class="eyebrow">{"LỜI ƯỚC DƯỚI CỰC QUANG"}</p>
                                <h2 id="wish-section-title">{"Thả một điều nhỏ lên trời sao"}</h2>
                                <p>{"Lời ước được giữ trên trình duyệt này và hóa thành một vì sao bay giữa cực quang."}</p>
                            </div>
                            <form id="wish-form" class="outdoor-wish-form" novalidate={true}>
                                <label class="sr-only" for="wish-input">{"Lời ước của bạn"}</label>
                                <input id="wish-input" name="wish" type="text" maxlength="80" autocomplete="off" placeholder="Mùa đông này, tớ ước…" />
                                <button id="wish-send" class="primary-button" type="submit">{"Thả lên trời ✦"}</button>
                            </form>
                            <p id="wish-status" class="outdoor-wish-status" role="status" aria-live="polite"></p>
                            <ul id="wish-list" class="outdoor-wish-list" aria-label="Những lời ước đã thả lên trời"></ul>
                        </section>
                    </div>
                </div>
                <p id="star-hunt-status" class="outdoor-star-status" role="status" aria-live="polite">
                    {"Sáu ngôi sao lấp lánh đang trốn trong cảnh tuyết. Chạm để tìm nhé!"}
                </p>
            </div>

            <footer class="scene-footer outdoor-footer">
                <div class="outdoor-footer-copy">
                    <span class="eyebrow">{"NOËL · MỘT ĐÊM DÀI, MỘT KHOẢNG SÂN ĐẦY PHÉP MÀU"}</span>
                    <p>{"Gió lạnh rồi sẽ dịu, tuyết rơi rồi sẽ đọng thành kỷ niệm. Khi nào lạnh, cánh cửa trở về luôn mở."}</p>
                </div>
                <div class="outdoor-footer-actions">
                    <span class="outdoor-footer-note">{"Tiến trình người tuyết, lời ước và kỷ lục ném tuyết được lưu trên máy này."}</span>
                    <button id="outdoor-back-bottom" class="primary-button" type="button" onclick={back}>{"← Trở lại căn phòng ấm"}</button>
                </div>
            </footer>
        </section>
    }
}
