use yew::prelude::*;

pub(super) fn choice_icon(field: &str, index: usize, color: &str) -> Html {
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
