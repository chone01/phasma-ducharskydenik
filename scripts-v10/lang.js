var lang = "cz"
var lang_data = null
const lang_currency = ["cz","sk"]
var lang_menu_widths = {cz:{left:"196px",width:"168px",maps:"calc(100% - 265px)"},sk:{left:"196px",width:"168px",maps:"calc(100% - 265px)"}}

function load_voice(){
    timer_snd = [
        new Audio(`assets/finish.mp3`),
        new Audio(`assets/voice/1.mp3`),
        new Audio(`assets/voice/2.mp3`),
        new Audio(`assets/voice/3.mp3`),
        new Audio(`assets/voice/4.mp3`),
        new Audio(`assets/voice/5.mp3`),
        new Audio(`assets/voice/spirit_smudge.mp3`),
        new Audio(`assets/voice/standard_smudge.mp3`),
        new Audio(`assets/voice/demon_smudge.mp3`),
        new Audio(`assets/voice/demon_cooldown.mp3`),
        new Audio(`assets/voice/standard_cooldown.mp3`),
        new Audio(`assets/voice/standard_hunt.mp3`),
        new Audio(`assets/voice/cursed_hunt.mp3`),
        new Audio('assets/start.mp3'),
        new Audio('assets/stop.mp3'),
        new Audio(`assets/voice/sound_cooldown.mp3`),
        new Audio(`assets/voice/myling_cooldown.mp3`),
        new Audio(`assets/obambo-alert.mp3`)
    ];
    timer_snd[0].preload = 'auto';
    timer_snd[1].preload = 'auto';
    timer_snd[2].preload = 'auto';
    timer_snd[3].preload = 'auto';
    timer_snd[4].preload = 'auto';
    timer_snd[5].preload = 'auto';
    timer_snd[6].preload = 'auto';
    timer_snd[7].preload = 'auto';
    timer_snd[8].preload = 'auto';
    timer_snd[9].preload = 'auto';
    timer_snd[10].preload = 'auto';
    timer_snd[11].preload = 'auto';
    timer_snd[12].preload = 'auto';
    timer_snd[13].preload = 'auto';
    timer_snd[14].preload = 'auto';
    timer_snd[15].preload = 'auto';
    timer_snd[16].preload = 'auto';
    timer_snd[17].preload = 'auto';
    timer_snd[0].load();
    timer_snd[1].load();
    timer_snd[2].load();
    timer_snd[3].load();
    timer_snd[4].load();
    timer_snd[5].load();
    timer_snd[6].load();
    timer_snd[7].load();
    timer_snd[8].load();
    timer_snd[9].load();
    timer_snd[10].load();
    timer_snd[11].load();
    timer_snd[12].load();
    timer_snd[13].load();
    timer_snd[14].load();
    timer_snd[15].load();
    timer_snd[16].load();
    timer_snd[17].load();
}

