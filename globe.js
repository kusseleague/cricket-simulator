// KWICK KRICK SIM — GLOBE / VENUE EXPLORER

(() => {

    "use strict";

    const venues = [
        ["chandigarh","Chandigarh","India",30.73,76.78],
        ["chennai","Chennai","India",13.08,80.27],
        ["hyderabad","Hyderabad","India",17.39,78.49],
        ["bengaluru","Bengaluru","India",12.97,77.59],
        ["kolkata","Kolkata","India",22.57,88.36],
        ["mumbai","Mumbai","India",19.08,72.88],
        ["brisbane","Brisbane","Australia",-27.47,153.03],
        ["napoli","Napoli","Italy",40.85,14.27],
        ["birmingham","Birmingham","United Kingdom",52.48,-1.89],
        ["london","London · Lord's","United Kingdom",51.53,-0.17],
        ["manchester","Manchester","United Kingdom",53.48,-2.24],
        ["adelaide","Adelaide","Australia",-34.93,138.60],
        ["sydney","Sydney","Australia",-33.87,151.21],
        ["melbourne","Melbourne","Australia",-37.81,144.96],
        ["abudhabi","Abu Dhabi","UAE",24.45,54.38],
        ["dubai","Dubai","UAE",25.20,55.27],
        ["milano","Milano","Italy",45.46,9.19],
        ["londonoval","London · The Oval","United Kingdom",51.48,-0.11],
        ["capetown","Cape Town","South Africa",-33.92,18.42],
        ["auckland","Auckland","New Zealand",-36.85,174.76],
        ["newyork","New York","USA",40.71,-74.01],
        ["gospeloak","Gospel Oak","United Kingdom",51.55,-0.15],
        ["vale","The Vale · Bilston","United Kingdom",52.57,-2.07],
        ["harare","Harare","Zimbabwe",-17.83,31.05],
        ["entebbe","Entebbe","Uganda",0.06,32.46],
        ["guyana","Guyana · Providence","Guyana",6.76,-58.18],
        ["florida","Florida · Lauderhill","USA",26.14,-80.22],
        ["losangeles","Los Angeles · Pomona","USA",34.06,-117.77],
        ["amsterdam","Amsterdam · VRA","Netherlands",52.32,4.83],
        ["johannesburg","Johannesburg","South Africa",-26.20,28.05]

    ].map(([id,name,country,lat,lon]) => ({
        id,name,country,lat,lon
    }));

    const getVenue = id => venues.find(v => v.id === id);

    const sources = {
        d3: "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js",
        topo: "https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js",
        world: "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json"
    };

    const $ = id => document.getElementById(id);

    let dialog, canvas, ctx, projection, borders, land, grid;

    let ready = false;
    let loading = null;
    let frame = 0;
    let groups = [];

    let center = [25,20];
    let zoom = 1;
    let selected = "chennai";
    let drag = null;

    let w = 0;
    let h = 0;
    let radius = 0;

    const pct = multiplier => {

        const n = Math.round((multiplier - 1) * 100);

        return (n > 0 ? "+" : "") + n + "%";
    };

    const economyText = n =>
        n < 1 ? "Bowler-friendly" :
        n > 1 ? "Batter-friendly" :
        "Neutral";

    const esc = value => String(value).replace(/[&<>"']/g, c =>
        ({
            "&":"&amp;",
            "<":"&lt;",
            ">":"&gt;",
            "\"":"&quot;",
            "'":"&#39;"
        }[c])
    );

    // =========================
    // PITCH ANALYSIS
    // =========================

    function pitchStyle(p) {

        if (
            p.scoringMultiplier >= 1.07 &&
            p.wicketMultiplier <= 1
        ) return "Flat / high-scoring profile";

        if (
            p.spinAssistance >= 70 &&
            p.spinEconomyMultiplier < 1
        ) return "Dry / spin-friendly profile";

        if (
            p.paceAssistance >= 70 &&
            p.paceEconomyMultiplier < 1
        ) return "Seam / pace-friendly profile";

        if (
            p.scoringMultiplier < .96 &&
            p.wicketMultiplier > 1
        ) return "Bowling-friendly profile";

        return "Mixed / balanced profile";
    }

    function advice(p) {

        const items = [];

        if (
            p.paceEconomyMultiplier < p.spinEconomyMultiplier &&
            p.paceEconomyMultiplier < 1
        ) {
            items.push("Prioritise pace bowling over spin.");

        } else if (
            p.spinEconomyMultiplier < p.paceEconomyMultiplier &&
            p.spinEconomyMultiplier < 1
        ) {
            items.push("Prioritise spin options over pace.");

        } else if (
            p.paceEconomyMultiplier === p.spinEconomyMultiplier &&
            p.paceEconomyMultiplier < 1
        ) {
            items.push("Both bowling styles receive economy assistance.");

        } else {

            items.push("Neither bowling style receives a clear economy advantage.");
        }

        if (p.scoringMultiplier > 1)
            items.push("Above-neutral scoring multiplier.");

        if (p.scoringMultiplier < 1)
            items.push("Below-neutral scoring multiplier.");

        if (p.chasingAdvantage > 1)
            items.push("Chasing receives a scoring boost.");

        else if (p.chasingAdvantage < 1)
            items.push("Chasing is slightly disadvantaged.");

        else
            items.push("No configured chasing advantage.");

        return items.map(s => "<li>" + s + "</li>").join("");
    }

    // =========================
    // VENUE PROFILE
    // =========================

    function showVenue(id, rotate = false) {

        const v = getVenue(id);

        if (!v) return;

        selected = id;

        $("kkgSearch").value = id;

        $("kkgCluster").replaceChildren();

        const p =
            typeof getPitchConditions === "function"
                ? getPitchConditions(id)
                : null;

        if (!p) {

            $("kkgProfile").textContent =
                "Pitch profile unavailable.";

            return;
        }

     $("kkgProfile").innerHTML = `

    <div class="kkg-photo">

        <img src="${({
            entebbe:'UGANDA.png',
            guyana:'Guyana.png',
            florida:'florida.avif',
            losangeles:'LOS ANGELES.png',
            amsterdam:'AMSTERDAM.png'
        })[v.id] || v.id + '.webp'}"

        alt=""
        onerror="this.style.display='none'">

        <div>
                    <small>${esc(v.country)}</small>
                    <h2>${esc(v.name)}</h2>
                </div>

            </div>

            <div class="kkg-details">

                <div class="kkg-style">
                    ${esc(pitchStyle(p))}
                </div>

                <small>
                    Pitch style inferred from Season 9 settings
                </small>

                <div class="kkg-ref">

                    <span>REFERENCE FIRST-INNINGS TOTAL</span>

                    <strong>${p.averageFirstInnings}</strong>

                </div>

                <div class="kkg-stats">

                    <div>
                        <small>PACE ECONOMY</small>
                        <strong>${pct(p.paceEconomyMultiplier)}</strong>
                        <span>${economyText(p.paceEconomyMultiplier)}</span>
                    </div>

                    <div>
                        <small>SPIN ECONOMY</small>
                        <strong>${pct(p.spinEconomyMultiplier)}</strong>
                        <span>${economyText(p.spinEconomyMultiplier)}</span>
                    </div>

                    <div>
                        <small>SCORING</small>
                        <strong>${pct(p.scoringMultiplier)}</strong>
                        <span>All innings</span>
                    </div>

                    <div>
                        <small>WICKETS</small>
                        <strong>${pct(p.wicketMultiplier)}</strong>
                        <span>Wicket multiplier</span>
                    </div>

                    <div class="kkg-wide">

                        <small>CHASE SCORING MODIFIER</small>

                        <strong>${pct(p.chasingAdvantage)}</strong>

                    </div>

                </div>

                <h3>Venue tactics</h3>

                <ul>${advice(p)}</ul>

                <p class="kkg-disclaimer">

                    Reference totals are configured values,
                    not measured averages. Modifiers are not
                    win probabilities. Negative economy
                    favours bowlers.

                </p>

            </div>
        `;

        if (rotate) {

            center = [v.lon, v.lat];
        }

        drawSoon();
    }

    // =========================
    // LOAD WORLD MAP
    // =========================

    function loadScript(src, object) {

        if (window[object])
            return Promise.resolve();

        return new Promise((resolve,reject) => {

            const s = document.createElement("script");

            s.src = src;
            s.async = true;

            s.onload = () =>
                window[object]
                    ? resolve()
                    : reject(new Error("Library unavailable"));

            s.onerror = () => {

                s.remove();

                reject(new Error("Could not load globe library"));
            };

            document.head.appendChild(s);
        });
    }

    async function loadGlobe() {

        if (ready) return;
        if (loading) return loading;

        $("kkgStatus").textContent = "Loading world map…";

        loading = (async () => {

            try {

                const [, , response] = await Promise.all([

                    loadScript(sources.d3,"d3"),

                    loadScript(sources.topo,"topojson"),

                    fetch(sources.world)

                ]);

                if (!response.ok) {
                    throw new Error("Map unavailable");
                }

                const world = await response.json();

                land = topojson.feature(
                    world,
                    world.objects.land
                );

                borders = topojson.mesh(
                    world,
                    world.objects.countries,
                    (a,b) => a !== b
                );

                projection = d3.geoOrthographic()
                    .clipAngle(90)
                    .precision(.7);

                grid = d3.geoGraticule10();

                ready = true;

                $("kkgStatus").textContent =
                    "Drag to rotate · Scroll to zoom · Click a city";

                resize();

            } catch (err) {

                $("kkgStatus").textContent =
                    "Map unavailable. Select any venue from the list.";

                console.warn("[KWICK GLOBE]",err);

            } finally {

                loading = null;
            }

        })();

        return loading;
    }

    function resize() {

        if (!dialog.open) return;

        const box = canvas.getBoundingClientRect();

        w = box.width;
        h = box.height;

        if (!w || !h) return;

        const dpr =
            Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(w*dpr);
        canvas.height = Math.round(h*dpr);

        ctx.setTransform(dpr,0,0,dpr,0,0);

        drawSoon();
    }

    function drawSoon() {

        if (frame || !dialog?.open) return;

        frame = requestAnimationFrame(() => {

            frame = 0;

            draw();
        });
    }

    // =========================
    // RENDER GLOBE
    // =========================

    function draw() {

        if (!ready || !w || !h) return;

        radius = Math.min(w,h)*.45*zoom;

        projection
            .translate([w/2,h/2])
            .scale(radius)
            .rotate([-center[0],-center[1],0]);

        const path = d3.geoPath(projection,ctx);

        ctx.clearRect(0,0,w,h);

        const sphere = {type:"Sphere"};

        const sea = ctx.createRadialGradient(
            w*.39,h*.32,0,w/2,h/2,radius
        );

        sea.addColorStop(0,"#173a55");
        sea.addColorStop(1,"#071726");

        ctx.beginPath();
        path(sphere);

        ctx.fillStyle = sea;
        ctx.fill();

        ctx.save();

        ctx.beginPath();
        path(sphere);
        ctx.clip();

        ctx.beginPath();
        path(grid);

        ctx.strokeStyle = "#81b2c322";
        ctx.lineWidth = .65;
        ctx.stroke();

        ctx.beginPath();
        path(land);

        ctx.fillStyle = "#375f4f";
        ctx.fill();

        ctx.beginPath();
        path(land);

        ctx.strokeStyle = "#8eae9d";
        ctx.lineWidth = .65;
        ctx.stroke();

        ctx.beginPath();
        path(borders);

        ctx.strokeStyle = "#c7d3af85";
        ctx.lineWidth = .55;
        ctx.stroke();

        ctx.restore();

        ctx.beginPath();
        path(sphere);

        ctx.strokeStyle = "#86b1c9";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Group nearby city markers.

        groups = [];

        for (const v of venues) {

            if (
                d3.geoDistance(center,[v.lon,v.lat]) >=
                Math.PI/2 - .008
            ) continue;

            const [x,y] = projection([v.lon,v.lat]);

            if (x<0 || y<0 || x>w || y>h) continue;

            const g = groups.find(g =>
                Math.hypot(x-g.x,y-g.y)<18
            );

            if (g) {

                g.venues.push(v);

            } else {

                groups.push({x,y,venues:[v]});
            }
        }

        ctx.font = "600 11px Arial";
        ctx.textBaseline = "middle";

        const used = [];

        for (const g of groups) {

            const active =
                g.venues.some(v => v.id === selected);

            const label =
                g.venues.length > 1
                    ? g.venues[0].name.split(" · ")[0] +
                      "+" + (g.venues.length-1)
                    : g.venues[0].name;

            ctx.beginPath();

            ctx.arc(
                g.x,g.y,active ? 8 : 5.5,0,Math.PI*2
            );

            ctx.fillStyle =
                active ? "#fff2c0" : "#f8bd52";

            ctx.fill();

            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "#5c3918";
            ctx.stroke();

            const tw = ctx.measureText(label).width+12;

            const lx =
                Math.max(2,Math.min(w-tw-2,g.x+10));

            const ly = g.y-17;

            if (
                active ||
                !used.some(a =>
                    lx<a.x+a.w &&
                    lx+tw>a.x &&
                    ly<a.y+17 &&
                    ly+17>a.y
                )
            ) {

                ctx.fillStyle = "#061320db";
                ctx.fillRect(lx,ly,tw,17);

                ctx.fillStyle =
                    active ? "#fff2c0" : "#f6e6b9";

                ctx.fillText(label,lx+6,ly+8.5);

                used.push({x:lx,y:ly,w:tw});

                g.labelBox = {
                    x:lx,y:ly,w:tw,h:17
                };
            }
        }
    }

    // =========================
    // CITY SELECTION
    // =========================

    function pick(x,y) {

        let g = groups.find(g =>
            Math.hypot(x-g.x,y-g.y)<=13
        );

        if (!g) {

            g = groups.find(g =>
                g.labelBox &&
                x>=g.labelBox.x &&
                x<=g.labelBox.x+g.labelBox.w &&
                y>=g.labelBox.y &&
                y<=g.labelBox.y+g.labelBox.h
            );
        }

        if (!g) return;

        if (g.venues.length === 1) {

            return showVenue(g.venues[0].id);
        }

        const cluster = $("kkgCluster");

        cluster.replaceChildren();

        const tip = document.createElement("small");

        tip.textContent = "Choose a nearby venue:";

        cluster.append(tip);

        for (const v of g.venues) {

            const b = document.createElement("button");

            b.type = "button";
            b.textContent = v.name;

            b.onclick = () => showVenue(v.id);

            cluster.append(b);
        }
    }

    function changeZoom(factor) {

        zoom = Math.max(1,Math.min(3,zoom*factor));

        drawSoon();
    }

    function openGlobe() {

        if (!dialog.open) dialog.showModal();

        showVenue(selected);

        requestAnimationFrame(resize);

        loadGlobe();
    }

    // =========================
    // MAIN MENU INTEGRATION
    // =========================

    function init() {

        const menu =
            document.querySelector("#kkMainMenu .kkMenuButtons");

        if (!menu || $("kkGlobeButton")) return;

        const b = document.createElement("button");

        b.id = "kkGlobeButton";
        b.type = "button";
        b.textContent = "🌍 GLOBE";
        b.onclick = openGlobe;

        const browse = Array.from(
            menu.querySelectorAll("button")
        ).find(x =>
            x.textContent.includes("BROWSE PLAYERS")
        );

        if (browse) browse.after(b);

        else menu.append(b);

        dialog = document.createElement("dialog");

        dialog.id = "kkGlobeDialog";

        dialog.setAttribute(
            "aria-labelledby","kkgTitle"
        );

        dialog.innerHTML = `

            <header class="kkg-header">

                <div>

                    <small>KWICK KRICK SIM · SEASON 9</small>

                    <h1 id="kkgTitle">GLOBE</h1>

                </div>

                <button type="button" id="kkgClose">
                    ← MAIN MENU
                </button>

            </header>

            <div class="kkg-layout">

                <section class="kkg-map">

                    <div class="kkg-toolbar">

                        <div>

                            <strong>World venue explorer</strong>

                            <small>${venues.length} configured venues</small>

                        </div>

                        <div>

                            <button id="kkgMinus" type="button">−</button>

                            <button id="kkgPlus" type="button">+</button>

                            <button id="kkgReset" type="button">Reset</button>

                        </div>

                    </div>

                    <canvas id="kkgCanvas"
                            aria-label="Rotatable world map">
                    </canvas>

                    <p id="kkgStatus" role="status">

                        Loading world map…

                    </p>

                    <div id="kkgCluster"></div>

                    <label for="kkgSearch">Select a venue</label>

                    <select id="kkgSearch"></select>

                    <small class="kkg-credit">

                        Map: Natural Earth / World Atlas.
                        Markers are approximate city locations.

                    </small>

                </section>

                <aside id="kkgProfile" aria-live="polite"></aside>

            </div>
        `;

        document.body.appendChild(dialog);

        canvas = $("kkgCanvas");

        ctx = canvas.getContext("2d");

        for (const v of venues) {

            $("kkgSearch").add(
                new Option(
                    v.name+" — "+v.country,v.id
                )
            );
        }

        $("kkgSearch").onchange = e =>
            showVenue(e.target.value,true);

        $("kkgClose").onclick = () =>
            dialog.close();

        $("kkgMinus").onclick = () =>
            changeZoom(1/1.25);

        $("kkgPlus").onclick = () =>
            changeZoom(1.25);

        $("kkgReset").onclick = () => {

            center = [25,20];

            zoom = 1;

            drawSoon();
        };

        canvas.addEventListener("pointerdown",e => {

            if (!ready) return;

            canvas.setPointerCapture(e.pointerId);

            drag = {
                x:e.clientX,
                y:e.clientY,
                lon:center[0],
                lat:center[1],
                moved:false
            };
        });

        canvas.addEventListener("pointermove",e => {

            if (!drag) return;

            const dx = e.clientX-drag.x;

            const dy = e.clientY-drag.y;

            if (Math.hypot(dx,dy)>4) {

                drag.moved = true;
            }

            if (!drag.moved) return;

            const sensitivity =
                180/(Math.PI*Math.max(radius,80));

            center = [

                ((drag.lon-dx*sensitivity+540)%360+360)%360-180,

                Math.max(
                    -85,
                    Math.min(85,drag.lat+dy*sensitivity)
                )
            ];

            drawSoon();
        });

        canvas.addEventListener("pointerup",e => {

            if (drag && !drag.moved) {

                const rect = canvas.getBoundingClientRect();

                pick(
                    e.clientX-rect.left,
                    e.clientY-rect.top
                );
            }

            drag = null;
        });

        canvas.addEventListener("pointercancel",() => {

            drag = null;
        });

        canvas.addEventListener("wheel",e => {

            e.preventDefault();

            changeZoom(Math.exp(-e.deltaY*.001));

        },{passive:false});

        new ResizeObserver(resize).observe(canvas);

        dialog.addEventListener("close",() => {

            drag = null;
        });
    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded",init);

    } else {

        init();
    }

})();
