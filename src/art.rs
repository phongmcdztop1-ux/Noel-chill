use yew::prelude::*;

pub fn svg_defs() -> Html {
    html! {
        <svg class="svg-defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <symbol id="snowflake" viewBox="0 0 100 100">
                    <g fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round">
                        <path d="M50 5v90M11 27.5l78 45M11 72.5l78-45"/>
                        <path d="m35 15 15 13 15-13M35 85l15-13 15 13M12 45l19-7-3-19M88 55l-19 7 3 19M28 81l3-19-19-7M72 19l-3 19 19 7"/>
                        <path d="m42 5 8 8 8-8M42 95l8-8 8 8"/>
                    </g>
                </symbol>
                <symbol id="sparkle" viewBox="0 0 40 40">
                    <path d="M20 0c2 15 5 18 20 20-15 2-18 5-20 20C18 25 15 22 0 20 15 18 18 15 20 0Z" fill="currentColor"/>
                </symbol>
                <symbol id="gift" viewBox="0 0 60 66">
                    <path d="M6 29h48v31a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="var(--gift-color,#b3323f)"/>
                    <path d="M3 24a3 3 0 0 1 3-3h48a3 3 0 0 1 3 3v9H3Z" fill="var(--gift-lid-color,#d34b55)"/>
                    <path d="M26 21h9v43h-9Z" fill="#f5d6a0"/>
                    <path d="M30 21C2 22 12-5 26 11l4 10Zm0 0C58 22 49-5 35 11l-5 10Z" fill="none" stroke="#f5d6a0" stroke-width="5"/>
                    <path d="M8 36h15v24H8Z" fill="#fff" opacity=".07"/>
                </symbol>
            </defs>
        </svg>
    }
}

pub fn tiny_actor(mood: &str) -> Html {
    let mood_class = match mood {
        "sleepy" | "curious" | "cheerful" | "proud" | "surprised" | "sparkle" | "happy"
        | "excited" | "wow" | "wink" => format!("is-{}", mood),
        _ => "is-happy".to_string(),
    };

    html! {
        <svg class={classes!("tiny-robot", mood_class)} viewBox="0 0 320 340" aria-hidden="true" focusable="false">
          <ellipse class="tiny-shadow" cx="155" cy="316" rx="95" ry="13" fill="#071b1b" opacity=".35"/>
          <g class="tiny-bob">
            <g class="tiny-motion">
              <g class="tiny-arm-right">
                <path d="M230 220Q290 178 302 240L300 296Q265 320 232 293Z" fill="#a4424e" stroke="#d28b79" stroke-width="3"/>
                <path d="M258 218 251 202 277 202 270 218" fill="none" stroke="#ddbb79" stroke-width="6"/>
              </g>
              <g class="tiny-body">
                <path d="M88 213Q152 187 222 213L231 287Q155 315 78 287Z" fill="#a6424e"/>
                <path d="M90 276Q158 295 221 275" fill="none" stroke="#f2e8d1" stroke-width="12"/>
                <path d="M80 206Q107 195 130 218Q155 207 178 218Q205 195 232 206Q226 269 155 279Q84 263 80 206Z" fill="#f1ead8"/>
                <path d="M111 230Q154 250 199 229" fill="none" stroke="#d2d3bc" stroke-width="3"/>
              </g>
              <g class="tiny-arm-left"><path d={if matches!(mood,"cheerful"|"excited"|"wink"){ "M88 226Q36 236 38 164" }else if mood=="proud"{"M88 226Q42 211 73 182"}else{"M88 226Q45 237 49 263"}} fill="none" stroke="#c45f66" stroke-width="22" stroke-linecap="round"/></g>
              <g class="tiny-head">
                <rect x="62" y="109" width="186" height="111" rx="37" fill="#193d3c" stroke="#cbbd94" stroke-width="5"/>
                <rect x="74" y="123" width="162" height="78" rx="25" fill="#0d272c"/>
                <g fill="#7df4ff">
                  <ellipse class="tiny-eye" cx="114" cy="160" rx={if mood=="curious"{"17"}else{"14"}} ry={if mood=="sleepy"{"4"}else if matches!(mood,"surprised"|"wow"){"24"}else{"19"}}/>
                  <ellipse class="tiny-eye" cx="197" cy="160" rx="14" ry={if matches!(mood,"sleepy"|"wink"){"4"}else if matches!(mood,"surprised"|"wow"){"24"}else{"19"}}/>
                </g>
                <path class="tiny-mouth" d={match mood {
                    "surprised" | "wow" => "M150 191a6 7 0 1 0 12 0a6 7 0 1 0-12 0",
                    "sleepy" => "M150 189q6 2 12 0",
                    "curious" => "M149 191q7-5 14-3",
                    "excited" | "cheerful" => "M140 184Q156 207 172 184Z",
                    _ => "M145 187Q156 199 168 187",
                }} fill="none" stroke="#e7a29c" stroke-width="3" stroke-linecap="round"/>
                <g class="tiny-hat"><path d="M76 114Q92 25 182 38Q234 42 252 85L227 94Q209 59 183 76L218 116Z" fill="#b34854" stroke="#d97876" stroke-width="3"/><path d="M74 111Q154 93 237 111L236 131Q155 116 74 132Z" fill="#f8efda"/><circle cx="251" cy="88" r="17" fill="#f8efda"/></g>
              </g>
              <g class="tiny-scarf"><g stroke-linejoin="round"><path d="M178 215q8 30 40 48l14-20q-26-11-35-34" fill="#aa3346"/><path d="M80 202Q146 225 230 202l-1 16Q156 241 80 219Z" fill="#bd4151"/><path d="M86 213q72 20 136 0m-22 29 13-14m-6 21 14-15" fill="none" stroke="#f6ce90" stroke-width="4" stroke-dasharray="6 4"/></g></g>
              <g class="tiny-feet"><path d="M107 301 102 315M200 301 207 315" stroke="#cca969" stroke-width="15" stroke-linecap="round"/></g>
              <g class="tiny-gift"><path d="M259 257h29v27h-29z" fill="#dbb773"/><path d="M273 253v32M257 261h33" stroke="#f6e4bb" stroke-width="4"/></g>
              if matches!(mood,"sparkle"|"excited") { <path class="tiny-spark" d="m43 94 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#e9c374"/> }
            </g>
          </g>
        </svg>
    }
}

pub fn winter_village() -> Html {
    html! {<svg class="winter-village" viewBox="0 0 1400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 165Q200 110 380 162T730 153T1080 160T1400 145V220H0Z" fill="#173e39"/><g fill="#244b42" stroke="#acc0a1" stroke-width="4"><path d="M110 164V104L160 65 210 104V164ZM290 168V117L330 86 370 117V168ZM1080 170V95L1130 56 1180 95V170ZM1240 169V122L1280 91 1320 122V169Z"/></g><g fill="#efca86"><path d="M143 115h16v21h-16ZM174 115h16v21h-16ZM319 131h19v21h-19ZM1113 107h16v25h-16ZM1141 107h16v25h-16ZM1271 132h19v22h-19Z"/></g><path d="M0 188Q270 155 510 183T910 181T1400 179V220H0Z" fill="#bccbb6"/><path d="M0 204Q300 185 560 202T1050 198T1400 198V220H0Z" fill="#e4e3cc"/></svg>}
}

/// Deterministic field of twinkling stars, cheap to render and animate in CSS.
pub fn sparkle_field(count: usize, seed: usize) -> Html {
    html! {
        <div class="sparkle-field" aria-hidden="true">
            {
                for (0..count).map(|i| {
                    let x = (i * 37 + seed * 13) % 100;
                    let y = (i * 61 + seed * 29) % 100;
                    let delay = -(((i * 17 + seed * 3) % 43) as f64) * 0.13;
                    let dur = 2.4 + (i % 5) as f64 * 0.55;
                    let size = 7 + (i % 4) * 4;
                    html! {
                        <span style={format!("left:{}%;top:{}%;--delay:{}s;--dur:{}s;font-size:{}px", x, y, delay, dur, size)}>{["✦", "✧", "✦", "·"][i % 4]}</span>
                    }
                })
            }
        </div>
    }
}

pub fn present_art() -> Html {
    html! {
        <svg class="present-art" viewBox="0 0 240 240" aria-hidden="true">
            <defs>
                <linearGradient id="box-front" x2="1" y2="1"><stop stop-color="#c64a4d"/><stop offset="1" stop-color="#8c2636"/></linearGradient>
                <linearGradient id="box-side"><stop stop-color="#9f303c"/><stop offset="1" stop-color="#7b2334"/></linearGradient>
                <linearGradient id="ribbon" x2="1" y2="1"><stop stop-color="#ffe5ab"/><stop offset=".5" stop-color="#dbad64"/><stop offset="1" stop-color="#f4d28f"/></linearGradient>
            </defs>
            <ellipse cx="121" cy="217" rx="77" ry="12" fill="#000" opacity=".2"/>
            <g class="present-box">
                <path d="m43 111 77 16v85l-77-21Z" fill="url(#box-front)"/>
                <path d="m120 127 77-26v87l-77 24Z" fill="url(#box-side)"/>
                <path d="m73 117 24 5v84l-24-7Z" fill="url(#ribbon)"/>
                <path d="m144 119 19-6v86l-19 6Z" fill="url(#ribbon)"/>
                <path d="m51 136 7 2m-7 27 7 2m106-23 7-2m-7 27 7-2" stroke="#f3c780" stroke-width="2" opacity=".3"/>
            </g>
            <g class="present-lid">
                <path d="m37 101 77-29 90 22-83 30Z" fill="#d36261"/>
                <path d="m37 101 84 23v21l-84-22Z" fill="#bc434b"/>
                <path d="m121 124 83-30v21l-83 30Z" fill="#9a303c"/>
                <path d="m65 90 24-9 88 23-24 9Z" fill="url(#ribbon)"/>
                <path d="m73 111 24 6v22l-24-6Z" fill="url(#ribbon)"/>
                <path d="m144 116 20-7v22l-20 7Z" fill="url(#ribbon)"/>
                <path d="m73 111 20 5 83-30-24-6Z" fill="#f1cf92"/>
                <path d="M118 86C46 91 64 28 97 54c12 9 15 24 21 32Z" fill="#d6a35d" stroke="#ffdf9e" stroke-width="3"/>
                <path d="M119 86c56-59 91-13 49-3-17 4-32 3-49 3Z" fill="#ecc184" stroke="#ffe6ac" stroke-width="3"/>
                <path d="M118 86c-15-19-11-36-23-40m23 40c16-20 27-25 43-21" fill="none" stroke="#bc874b" stroke-width="5"/>
                <ellipse cx="121" cy="86" rx="12" ry="10" fill="#f5d39a"/>
            </g>
        </svg>
    }
}
