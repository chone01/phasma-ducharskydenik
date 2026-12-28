
function accordian(elem){
    var panel = elem.nextElementSibling;
    var all_titles = $(elem).siblings(".wiki_title")
    var all_details = $(elem).siblings(".wiki_details")

    for(let i = 0; i < all_titles.length; i++){
        if (all_titles[i] != elem){
            all_titles[i].classList.remove("wiki_active")
        }
    }
    for(let i = 0; i < all_details.length; i++){
        if (all_details[i] != panel){
            all_details[i].style.height = "0px"
            all_details[i].style.display = "none"
        }
    }

    if (panel.style.height == '' || panel.style.height != '0px') {
        elem.classList.remove("wiki_active");
        panel.style.height = "0px"
        panel.style.display = "none";
    } else {
        elem.classList.add("wiki_active");
        panel.style.display = "table";
        panel.style.height = "auto"
    }

    setFlicker()
}

function openWikiFromURL(){
    params = new URL(window.location.href).searchParams
    if (params.get("wiki")){
        if(params.get("wiki") == "current-event"){
            showEvent()
            let url = new URL(window.location.href)
            url.searchParams.delete("wiki")
            history.replaceState(history.state,"",url.href)
        }
        else{
            openWikiPath(params.get("wiki"))
            let url = new URL(window.location.href)
            url.searchParams.delete("wiki")
            history.replaceState(history.state,"",url.href)
        }
    }
}

// -----------------------------------------------

function rand_normal(mean = 0.5, stddev = 0.25) {
    let u = Math.random();
    let v = Math.random();
    let num = Math.sqrt(-2.0 * Math.log(u == 0 ? 0.001 : u)) * Math.cos(2.0 * Math.PI * v);
    num = num * stddev + mean;
    return Math.min(Math.max(num, 0), 1);
}

function setFlicker(){}

function highLightBPMFinder(){
    var hidden = $("#show_tool_button").hasClass("filter_tool_button_back")
    if(hidden){
        toggleFilterTools()
    }

    setTimeout(() => {
        $("#tools-content").children(".modifier").addClass("focus-flash")
        setTimeout(() =>{
            $("#tools-content").children(".modifier").removeClass("focus-flash")
        },2000)
    },hidden ? 500 : 1)
}

function openGhostInfo(ghost){
    if(!$("#wiki_box").hasClass("tab-open"))
        showSideMenu("wiki",true)
    if(!$("#wiki-0-evidence").hasClass("wiki_active"))
        accordian(document.getElementById("wiki-0-evidence"))
    if(!$(`#wiki-0-evidence-${ghost.toLowerCase().replace(" ","-")}`).hasClass("wiki_active"))
        accordian(document.getElementById(`wiki-0-evidence-${ghost.toLowerCase().replace(" ","-")}`))
    document.getElementById(`wiki-0-evidence-${ghost.toLowerCase().replace(" ","-")}`).scrollIntoView({alignToTop:true,behavior:"smooth"})
}

function openWikiPath(path){

    delim = path.includes(">>") ? ">>" : "."

    if(!$("#wiki_box").hasClass("tab-open"))
        showSideMenu("wiki",true)

    final_el = path.split("#")[1]??false
    path = path.split("#")[0]
    
    path.split(delim).forEach(id => {
        if(!$(document.getElementById(`wiki-${id}`)).hasClass("wiki_active")){
            let wiki_elem = document.getElementById(`wiki-${id}`)
            if(wiki_elem.tagName == "DIV")
                accordian(document.getElementById(`wiki-${id}`))
        }
    })
    document.getElementById(`wiki-${path.split(delim)[path.split(delim).length - 1]}`).scrollIntoView({alignToTop:true,behavior:"smooth"})
    if(final_el)
        document.getElementById(final_el).scrollIntoView({alignToTop:true,behavior:"smooth"})
}

function generateWikiShareLink(elem,inline=false){
    let url = ""
    let e = elem.parentElement.previousElementSibling
    console.log(e)
    if(inline){
        let e2 = elem.previousElementSibling
        console.log(e2)
        while (!e2.id.includes("wiki-"))
            e2 = e2.previousElementSibling
        e = e2
    }
    do {
        url = `${e.id.replace("wiki-","")}${url == "" ? "" : "."}${url}`
        e = e.parentElement.previousElementSibling
    } while (e.id != "wiki-body" && e.id != "");

    ZNCopyShare(`${window.location.href}${window.location.href.includes("?") ? "&" : "?"}wiki=${url}`,"Copy Wiki Share Link")

    $(".wiki-share").html(`${lang_data['{{copy_share_link}}']} <img loading="lazy" src="imgs/share.png">`)
    elem.innerHTML = `${lang_data['{{copied}}']} <img loading="lazy" src="imgs/share.png">`
}

function generateEventShareLink(elem){
    ZNCopyShare(`${window.location.href}${window.location.href.includes("?") ? "&" : "?"}wiki=current-event`,"Copy Event Link")
    $(".wiki-share").html(`${lang_data['{{copy_share_link}}']} <img loading="lazy" src="imgs/share.png">`)
    elem.innerHTML = `${lang_data['{{copied}}']} <img loading="lazy" src="imgs/share.png">`
}

function zoomImage(elem,subtitle=null){
    $("#zoom_image").attr("src",$(elem).attr("src"))
    if(subtitle){
        $("#blackout_image_subtitle").text(subtitle)
        $("#blackout_image_subtitle").show()
    }
    else{
        $("#blackout_image_subtitle").hide()
    }
    $("#blackout_image").show()
    document.getElementById("blackout_image").style.opacity = 1
}

function zoomOutImage(){
    document.getElementById("blackout_image").style.opacity = 0
    setTimeout(() => {
        $("#blackout_image").hide()
    },500)
}