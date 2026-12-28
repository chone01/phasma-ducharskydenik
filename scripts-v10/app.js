var mquery = window.matchMedia("screen and (pointer: coarse) and (max-device-width: 600px)")
// Načítání dat a náhrada za služby původního autora (úprava: Tejren Productions, 2026)
let data_user = {}, custom_difficulties = {}
let lang_data_ready = false
const LANGS = ["cz","sk"]

// funkce původního projektu, které posílaly data na cizí servery
;["send_bpm_link","send_timer_link","send_ghost_link","send_ghost_data_link","send_ghost_tests_link","send_empty_data_link",
  "send_evidence_link","send_ghosts_link","send_modifier_link","send_sanity_link","send_map_preload_link","send_cur_map_link",
  "send_reset_link","send_timer","send_cooldown_timer","send_hunt_timer","send_sound_timer","send_guess","send_state","send_ml_state",
  "heartbeat","toggleVoicePrefix","start_voice","stop_voice","domovoi_heard","domovoi_msg","mute_broadcast","load_partners",
  "showWeekly","showInfo"].forEach(n => { if(typeof window[n] !== "function") window[n] = function(){} })

function getLang(){
    const p = new URL(location.href).searchParams.get("lang")
    let l = (p || getCookie("lang") || (navigator.language.startsWith("sk") ? "sk" : "cz")).toLowerCase()
    return LANGS.includes(l) ? l : "cz"
}

function setMapSize(size,btn){
    document.querySelector("#cur_map .map_size").innerText = size
    updateMapSize(size)
    $(".size-btn").removeClass("on"); $(btn).addClass("on")
}

function setGhostSpeed(idx){
    document.getElementById("ghost_modifier_speed").value = idx
    applyGhostSpeed(); bpm_calc(true); saveSettings()
}

// přepíše m/s na kartách podle nastavené rychlosti ducha
function applyGhostSpeed(){
    const idx = parseInt(document.getElementById("ghost_modifier_speed").value)
    const mult = [0.5,0.75,1,1.25,1.5][idx]
    document.querySelectorAll(".speed-btn").forEach((b,i) => b.classList.toggle("on", i === idx))
    document.querySelectorAll(".ghost_card").forEach(card => {
        const box = card.querySelector(".ghost_speed")
        if(!box.dataset.base) box.dataset.base = box.textContent
        const vals = box.querySelector(".ghost_speed_values")
        vals.childNodes.forEach(n => {
            if(n.nodeType !== 3 && n.nodeType !== 1) return
            if(n.nodeType === 1) return
            if(n.base === undefined) n.base = n.textContent
            n.textContent = n.base.replace(/\d+(,\d+|\.\d+)?/g, v => {
                const x = parseFloat(v.replace(",","."))*mult
                return (Math.round(x*100)/100).toString().replace(".",",")
            })
        })
    })
    setTempo()
}

async function loadAll(){
    const lang_ = getLang()
    setCookie("lang",lang_,90)
    lang = lang_
    const get = u => fetch(u, {cache:"no-cache"}).then(r => { if(!r.ok) throw new Error(u); return r })
    const [ui,data,guide] = await Promise.all([
        get(`lang-v10/${lang_}/data.json`).then(r=>r.json()),
        get(`data/ghosts.${lang_}.json`).then(r=>r.json()),
        get(`data/guide.${lang_}.html`).then(r=>r.text())
    ])
    lang_data = ui
    load_voice()
    all_ghosts = Object.fromEntries(data.ghosts.map(a => [a.ghost,a.name]))
    all_evidence = data.evidence
    document.getElementById("wiki-body").innerHTML = guide
    document.getElementById("evidence").innerHTML = Object.entries(data.evidence).map(([k,v]) => `
        <div class="evidence-row">
            <img class="monkey-smudge" style="display:none;" src="imgs/smudge.png">
            <button id="${k}" class="tricheck white" name="evidence" onclick="tristate(this)" value="${k}">
                <div id="checkbox" class="neutral"><span class="icon"></span></div><div class="label">${v}</div>
            </button>
            <img class="monkey-paw-select" src="imgs/paw-icon.png" onclick="monkeyPawFilter(this)">
        </div>`).join("")
    const cards = document.getElementById("cards"), wiki = document.getElementById("wiki-0-evidence-data")
    let html = "<div id='control_hints'>{{tap_int}}<br>{{dbl_tap_int}}</div><div id='all_control' class='all_control'><div id='expand_all' onclick='expandAll()'>{{expand_all}}</div><div id='collapse_all' onclick='collapseAll()'>{{collapse_all}}</div></div>"
    let whtml = ""
    data.ghosts.forEach(d => {
        bpm_speeds.add(d.min_speed)
        if(d.max_speed != null) bpm_speeds.add(d.max_speed)
        if(d.alt_speed != null) bpm_speeds.add(d.alt_speed)
        const g = new Ghost(d,data.evidence)
        html += g.ghostTemplate; whtml += g.wikiTemplate
    })
    cards.innerHTML = html; wiki.innerHTML = whtml
    document.getElementById("current-version-label").innerText = data.version

    // překlad stránky
    const walk = s => s.replace(/{{([^{}]+)}}/g, (m,inner) => {
        const [k,...args] = inner.split(",")
        let v = lang_data[`{{${k}}}`]
        if(v === undefined) return all_ghosts[k] || all_evidence[k] || m
        args.forEach((a,i) => v = v.replace(`{${i}}`,a))
        return v
    })
    document.body.innerHTML = walk(document.body.innerHTML)
    document.getElementById("language").value = lang_

    const raw = getCookie("state")
    let st
    if(!raw){
        Object.keys(all_evidence).forEach(k => state.evidence[k] = 0)
        Object.keys(all_ghosts).forEach(k => state.ghosts[k] = 1)
        st = JSON.parse(JSON.stringify(state))
    } else st = JSON.parse(raw)
    for(const [k,v] of Object.entries(st.evidence)){
        const el = document.getElementById(k); if(!el) continue
        if(v == 1) tristate(el,true)
        else if(v == -1){ tristate(el,true); tristate(el,true) }
        else if(v == -2) monkeyPawFilter($(el).parent().find(".monkey-paw-select"),true)
    }
    for(const group of [st.speed,st.sanity])
        for(const [k,v] of Object.entries(group)) if(v == 1) dualstate(document.getElementById(k),true)
    prev_monkey_state = st.prev_monkey_state ?? 0
    for(const [k,v] of Object.entries(st.ghosts)){
        const el = document.getElementById(k); if(!el) continue
        state.ghosts[k] = v
        if(v == 0){ state.ghosts[k] = 1; fade(el,true) }
        else if(v == -1) remove(el,true)
        else if(v == 2){ $(el).addClass("selected") }
        else if(v == -2){ $(el).addClass("died") }
        else if(v == 3){ $(el).addClass("guessed") }
    }
    if(window.matchMedia("screen and (pointer: coarse) and (max-device-width: 600px)").matches) $("#menu").show()
    loadSettings()
    applyGhostSpeed()
    filter(true)
    $("#page-loading").hide()
    openWikiFromURL()
}

// jednoduchá náhrada ikon play/pause (bez externí knihovny)
customElements.define("ion-icon", class extends HTMLElement {
    static get observedAttributes(){ return ["name"] }
    connectedCallback(){ this.draw() }
    attributeChangedCallback(){ this.draw() }
    draw(){ this.textContent = this.getAttribute("name") === "pause" ? "❚❚" : "▶" }
})

// popisek rozbalení na kartách v jazyce stránky
new MutationObserver((_, o) => {
    const l = document.querySelectorAll(".ghost_expand")
    if(!l.length || !lang_data["{{show_more}}"]) return
    l.forEach(e => { if(e.textContent.includes("Show More")) e.textContent = `▼ ${lang_data["{{show_more}}"]} ▼` })
}).observe(document.documentElement, {childList:true, subtree:true})

// viditelný odkaz na autora originálu pod seznamem duchů
const creditTimer = setInterval(() => {
    const cards = document.getElementById("cards")
    if(!cards || !lang_data["{{credit_short}}"] || !cards.querySelector(".ghost_card")) return
    const d = document.createElement("div")
    d.id = "autor-credit"; d.innerHTML = lang_data["{{credit_short}}"]
    cards.appendChild(d); clearInterval(creditTimer)
}, 300)

// telefon: pevná spodní lišta místo plovoucích záložek
function setupPhoneBar(){
    if(!matchMedia("screen and (pointer: coarse) and (max-device-width: 600px)").matches) return
    const bar = document.createElement("nav"); bar.id = "tel-bar"
    const items = [["filters","{{filters}}"],["tools","{{tools}}"],["wiki","{{guides}}"],["settings","{{settings}}"]]
    bar.innerHTML = items.map(([k,t]) => `<button data-k="${k}">${lang_data[t]}</button>`).join("")
    document.body.appendChild(bar)
    let open = null
    const sheet = () => document.getElementById("menu")
    const sideClose = k => showSideMenu(k,false,true) || 0
    const hideSide = k => { const m = document.getElementById(k+"_box"); m.style.left = "-100%"; m.classList.remove("tab-open") }
    const toolsShown = () => getComputedStyle(document.getElementById("tools-content")).display !== "none"
    function setTab(tools){
        document.getElementById("tools-content").style.display = tools ? "" : "none"
        document.getElementById("filter-content").style.display = tools ? "none" : ""
    }
    function show(k){
        hideSide("wiki"); hideSide("settings"); closeMenu()
        open = (open === k) ? null : k
        if(open === "filters" || open === "tools"){ setTab(open === "tools"); openMenu(); showMenu() }
        else if(open) showSideMenu(open,true)
        bar.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.k === open))
    }
    bar.addEventListener("click", e => { const b = e.target.closest("button"); if(b) show(b.dataset.k) })
    // křížek v panelu zruší i zvýraznění v liště
    document.addEventListener("click", e => { if(open && e.target.closest(".side-menu .icon")) show(open) })
    closeMenu()
}
const barTimer = setInterval(() => {
    if(lang_data["{{filters}}"] && document.querySelector(".ghost_card")){ clearInterval(barTimer); setupPhoneBar() }
}, 200)

// počítač: tlačítko Vymazat zůstává pořád vidět pod filtry
if(!matchMedia("screen and (pointer: coarse) and (max-device-width: 600px)").matches){
    const r = document.getElementById("reset"), u = document.getElementById("active-users")
    if(r && u) u.parentElement === document.getElementById("menu") ? u.before(r) : document.getElementById("menu").appendChild(r)
}

// počítač: tlačítko na rozbalení celého popisu na kartě
document.addEventListener("click", e => {
    const t = e.target.closest(".rozbalit"); if(!t) return
    e.stopPropagation()
    const open = t.closest(".ghost_card").classList.toggle("rozbaleno")
    t.textContent = (open ? "▲ " : "▼ ") + (open ? (lang_data["{{show_less}}"] || "Sbalit") : (lang_data["{{show_more}}"] || "Zobrazit víc"))
}, true)
new MutationObserver(() => {
    if(window.matchMedia("screen and (pointer: coarse) and (max-device-width: 600px)").matches) return
    if(typeof lang_data === "undefined" || !lang_data || !lang_data["{{show_more}}"]) return
    document.querySelectorAll(".ghost_card").forEach(c => {
        if(!c.querySelector(".rozbalit")) c.insertAdjacentHTML("beforeend", `<button type="button" class="rozbalit">▼ ${lang_data["{{show_more}}"]}</button>`)
    })
}).observe(document.documentElement, {childList:true, subtree:true})
