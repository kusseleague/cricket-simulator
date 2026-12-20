// KWICK KRICK SIM — FIELD PLACEMENT SYSTEM
// Phase 1: Visual placement only

(() => {

    const positions = [
        ["slip","Slip",175,111],
        ["gully","Gully",145,119],
        ["point","Point",115,163],
        ["cover","Cover",125,211],
        ["midOff","Mid-off",165,249],
        ["midOn","Mid-on",235,249],
        ["midwicket","Midwicket",275,211],
        ["squareLeg","Square leg",285,163],
        ["shortFine","Short fine",253,119],
        ["deepThird","Third man",100,51,1],
        ["deepPoint","Deep point",35,145,1],
        ["deepCover","Deep cover",58,238,1],
        ["longOff","Long-off",132,308,1],
        ["longOn","Long-on",268,308,1],
        ["deepMid","Deep midwicket",342,238,1],
        ["deepSquare","Deep square",365,145,1],
        ["fineLeg","Fine leg",300,51,1]

    ].map(([id,name,x,y,deep]) => ({
        id,name,x,y,deep:!!deep
    }));

    const formations = {

        powerplay: {
            attack: "slip gully point cover midOff midOn midwicket deepThird fineLeg",

            balanced: "slip point cover midOff midOn midwicket squareLeg deepThird fineLeg",

            defence: "point cover midOff midOn midwicket squareLeg shortFine deepCover deepSquare"
        },

        middle: {
            attack: "slip gully point cover midOff midOn midwicket deepThird fineLeg",

            balanced: "point cover midOff midOn midwicket deepThird deepCover longOn deepSquare",

            defence: "point midOff midOn squareLeg deepThird deepCover longOn deepMid fineLeg"
        },

        death: {
            attack: "point cover midOff midOn squareLeg deepCover longOff longOn fineLeg",

            balanced: "point cover midwicket shortFine deepThird deepCover longOff longOn deepSquare",

            defence: "point cover midwicket shortFine deepCover longOff longOn deepMid fineLeg"
        }
    };

    const phases = {
        powerplay: "POWERPLAY · OVERS 1–6",
        middle: "MIDDLE OVERS · 7–15",
        death: "DEATH OVERS · 16–20"
    };

    const state = {
        key: null,
        phase: "powerplay",
        preset: "balanced",
        field: [],
        from: "",
        to: ""
    };

    const byId = id => positions.find(p => p.id === id);

    const outside = field =>
        field.filter(id => byId(id)?.deep).length;

    const limit = () =>
        state.phase === "powerplay" ? 2 : 5;

    const valid = field =>
        field.length === 9 &&
        new Set(field).size === 9 &&
        field.every(id => byId(id)) &&
        outside(field) <= limit();

    let dialog;
    let button;
    let map;
    let fromSelect;
    let toSelect;
    let moveButton;
    let feedback;

    function setPreset(preset) {

        state.preset = preset;

        state.field =
            formations[state.phase][preset].split(" ");

        state.from = state.field[0];
        state.to = "";
    }

    function sync() {

        const count =
            typeof balls === "number" ? balls : 0;

        const key =
            (typeof matchSession !== "undefined"
                ? matchSession : 0) +
            ":" +
            (typeof secondInnings !== "undefined" &&
                secondInnings ? 2 : 1);

        const phase =
            count < 36 ? "powerplay" :
            count < 90 ? "middle" : "death";

        const live =
            !(typeof matchOver !== "undefined" && matchOver) &&
            !(typeof pendingKnockoutSuperOver !== "undefined" &&
                pendingKnockoutSuperOver);

        button.hidden = !live;

        if (!live && dialog.open) {
            dialog.close();
        }

        if (key !== state.key) {

            state.key = key;
            state.phase = phase;

            setPreset("balanced");

        } else if (phase !== state.phase) {

            state.phase = phase;

            if (state.preset !== "custom") {

                setPreset(state.preset);

            } else if (!valid(state.field)) {

                setPreset("balanced");
            }
        }

        return live;
    }

    function candidate() {

        if (
            !state.field.includes(state.from) ||
            !byId(state.to) ||
            state.field.includes(state.to)
        ) {
            return null;
        }

        return state.field.map(id =>
            id === state.from ? state.to : id
        );
    }

    function move() {

        const next = candidate();

        if (!next || !valid(next)) {

            feedback.textContent =
                "That move would exceed the fielding restriction.";

            updateMove();
            return;
        }

        state.field = next;
        state.preset = "custom";
        state.from = state.to;
        state.to = "";

        render("Fielder moved!");
    }

    function updateMove() {

        const next = candidate();

        moveButton.disabled =
            !next || !valid(next);

        if (next && !valid(next)) {

            feedback.textContent =
                "Maximum " + limit() +
                " fielders outside the circle in this phase.";
        }
    }

    function render(
        message = "Select a gold fielder, then an empty position."
    ) {

        dialog.querySelector("#kkfpPhase").textContent =
            phases[state.phase];

        dialog.querySelector("#kkfpOutside").textContent =
            outside(state.field) + "/" + limit();

        dialog.querySelector("#kkfpPreset").textContent =
            state.preset === "custom"
                ? "Custom field"
                : "Active: " + state.preset;

        dialog.querySelectorAll("[data-kkfp-preset]")
            .forEach(el => {

                el.setAttribute(
                    "aria-pressed",
                    String(el.dataset.kkfpPreset === state.preset)
                );
            });

        map.querySelectorAll(".kkfp-marker")
            .forEach(el => el.remove());

        for (const p of positions) {

            const occupied = state.field.includes(p.id);

            const marker = document.createElement("button");

            marker.type = "button";

            marker.className =
                "kkfp-marker" +
                (occupied ? " occupied" : "") +
                (p.id === state.from ? " selected" : "");

            marker.style.left = (p.x / 4) + "%";
            marker.style.top = (p.y / 3.6) + "%";

            marker.title =
                p.name + (occupied ? " — occupied" : " — available");

            marker.setAttribute("aria-label", marker.title);

            marker.setAttribute(
                "aria-pressed",
                String(p.id === state.from)
            );

            marker.innerHTML =
                '<span class="kkfp-dot"></span>' +
                (occupied
                    ? '<span class="kkfp-position-name">' +
                    p.name + "</span>"
                    : "");

            marker.addEventListener("click", () => {

                if (state.field.includes(p.id)) {

                    state.from = p.id;
                    state.to = "";

                    render(
                        "Selected " + p.name +
                        ". Choose an empty position."
                    );

                } else {

                    state.to = p.id;
                    toSelect.value = p.id;

                    move();
                }
            });

            map.appendChild(marker);
        }

        fromSelect.replaceChildren(
            ...positions
                .filter(p => state.field.includes(p.id))
                .map(p => new Option(p.name, p.id))
        );

        fromSelect.value = state.from;

        toSelect.replaceChildren(
            new Option("Select position", ""),
            ...positions
                .filter(p => !state.field.includes(p.id))
                .map(p => new Option(p.name, p.id))
        );

        toSelect.value = state.to;

        feedback.textContent = message;

        updateMove();
    }

    function open() {

        if (!sync()) return;

        if (
            typeof autoPlayTimer !== "undefined" &&
            autoPlayTimer
        ) {

            clearTimeout(autoPlayTimer);
            autoPlayTimer = null;

            render(
                "Auto Play paused. Resume after closing."
            );

        } else {

            render();
        }

        if (!dialog.open) {

            dialog.showModal();
        }
    }

    function init() {

        const stats =
            document.getElementById("stumpsStatsButton");

        const scoreboard =
            document.getElementById("scoreboard");

        if (
            !stats ||
            !scoreboard ||
            document.getElementById("kkFieldButton")
        ) return;

        button = document.createElement("button");

        button.type = "button";
        button.id = "kkFieldButton";
        button.textContent = "🎯 Field Settings";

        button.addEventListener("click", open);

        stats.after(button);

        dialog = document.createElement("dialog");

        dialog.id = "kkFieldDialog";

        dialog.setAttribute(
            "aria-labelledby",
            "kkfpHeading"
        );

        dialog.innerHTML = `

            <div class="kkfp-header">

                <div>
                    <small>KWICK KRICK SIM · SEASON 9</small>
                    <h2 id="kkfpHeading">FIELD SETTINGS</h2>
                </div>

                <button type="button" id="kkfpClose">
                    Close ✕
                </button>

            </div>

            <div class="kkfp-content">

                <div id="kkfpPhase" class="kkfp-phase"></div>

                <div class="kkfp-ground" id="kkfpGround"
                     aria-label="Cricket field">

                    <div class="kkfp-ring"></div>

                    <div class="kkfp-pitch"></div>

                    <span class="kkfp-side kkfp-off">
                        OFF SIDE
                    </span>

                    <span class="kkfp-side kkfp-leg">
                        LEG SIDE
                    </span>

                    <div class="kkfp-fixed kkfp-keeper">
                        <span>WK</span>
                    </div>

                    <div class="kkfp-fixed kkfp-bowler">
                        <span>BOWLER</span>
                    </div>

                </div>

                <div class="kkfp-metrics">

                    <div>
                        Movable fielders
                        <strong>9/9</strong>
                    </div>

                    <div>
                        Outside the circle
                        <strong id="kkfpOutside"></strong>
                    </div>

                </div>

                <div class="kkfp-subhead">

                    Field presets

                    <small id="kkfpPreset"></small>

                </div>

                <div class="kkfp-presets">

                    <button type="button"
                            data-kkfp-preset="attack">
                        Attacking
                    </button>

                    <button type="button"
                            data-kkfp-preset="balanced">
                        Balanced
                    </button>

                    <button type="button"
                            data-kkfp-preset="defence">
                        Defensive
                    </button>

                </div>

                <div class="kkfp-move">

                    <label>
                        Current position
                        <select id="kkfpFrom"></select>
                    </label>

                    <label>
                        New position
                        <select id="kkfpTo"></select>
                    </label>

                </div>

                <button type="button" id="kkfpMove">
                    Move fielder
                </button>

                <p id="kkfpFeedback"
                   role="status"
                   aria-live="polite">
                </p>

                <small class="kkfp-note">

                    Gold: fielders · Blue: bowler &amp; wicketkeeper
                    <br>
                   Field placements influence catching chances, singles and boundary protection. Pitch conditions remain the primary influence.

                </small>

            </div>

        `;

        document.body.appendChild(dialog);

        map = dialog.querySelector("#kkfpGround");

        fromSelect = dialog.querySelector("#kkfpFrom");

        toSelect = dialog.querySelector("#kkfpTo");

        feedback = dialog.querySelector("#kkfpFeedback");

        moveButton = dialog.querySelector("#kkfpMove");

        dialog.querySelector("#kkfpClose").onclick =
            () => dialog.close();

        dialog.addEventListener("click", e => {

            if (e.target === dialog) dialog.close();
        });

        dialog.querySelectorAll("[data-kkfp-preset]")
            .forEach(el => {

                el.addEventListener("click", () => {

                    setPreset(el.dataset.kkfpPreset);

                    render();
                });
            });

        fromSelect.onchange = () => {

            state.from = fromSelect.value;
            state.to = "";

            render();
        };

        toSelect.onchange = () => {

            state.to = toSelect.value;

            feedback.textContent = "";

            updateMove();
        };

        moveButton.onclick = move;

        sync();

        new MutationObserver(() => {

            const previous =
                state.key + ":" + state.phase;

            sync();

            if (
                dialog.open &&
                previous !== state.key + ":" + state.phase
            ) {
                render();
            }

        }).observe(scoreboard, {
            childList: true,
            subtree: true,
            characterData: true
        });

        window.kkFieldPlacement = {

            open,

            getState: () => {

                sync();

                return {
                    phase: state.phase,
                    preset: state.preset,
                   positions: [...state.field],
baseline: formations[state.phase].balanced.split(" "),
                    outside: outside(state.field)
                };
            }
        };
    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", init);

    } else {

        init();
    }

})();
