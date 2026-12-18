/* KWICK KRICK — MATCH CENTRE V2 */

(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const esc = v => String(v ?? "—").replace(/[&<>"']/g, c => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;",
        '"':"&quot;", "'":"&#39;"
    }[c]));

    const overs = b => `${Math.floor(b / 6)}.${b % 6}`;

    const colours = {
        arit: "#b71929",
        sumit: "#a50921",
        sahib: "#08735f",
        aaron: "#087cc7",
        faizan: "#246a48",
        baljot: "#b36c16",
        "black kites": "#b71929",
        "milano gladiators": "#a50921",
        "the vale titans": "#08735f",
        "doaba royal eagles": "#087cc7",
        "pathans": "#246a48",
        "punjab blazers": "#b36c16"
    };

    let fixture;
    let active = 0;

    function colour(name, i) {
        return colours[String(name).toLowerCase()]
            || ["#185b9e", "#b52638"][i % 2];
    }

    function logo(name) {

        const src =
            window.stumpsTeamCustomLogo?.(name) ||
            window.kkDefaultTeamLogo?.(name);

        return src
            ? `<img class="kkMCLogo" src="${esc(src)}" alt="">`
            : "";
    }

    function batters(c) {

        return (c?.lineup || []).map(name => ({
            name,
            ...(c.batters?.[name] || {})
        }));

    }

    function bowlers(c) {

        return (c?.bowlLineup || []).map(name => ({
            name,
            ...(c.bowlers?.[name] || {})
        })).filter(p => p.balls > 0 || p.runs > 0);

    }

    function appeared(p) {
        return p.balls > 0 || p.runs > 0 || p.out;
    }

    function banner(name, score, wickets, o, i) {

        return `
            <div class="kkMCTeamBar"
                style="--team:${colour(name,i)}">

                ${logo(name)}

                <strong>${esc(name)}</strong>

                <span>${esc(o)} OVERS</span>

                <b>${esc(score)}/${esc(wickets)}</b>

            </div>
        `;
    }

    function highlights(c) {

        const bat = batters(c)
            .filter(appeared)
            .sort((a,b) => b.runs - a.runs)
            .slice(0,3);

        const bowl = bowlers(c)
            .sort((a,b) =>
                b.wickets - a.wickets ||
                a.runs - b.runs
            )
            .slice(0,3);

        return `
            <div class="kkMCHighlights">

                <div>

                    <small>TOP BATTERS</small>

                    ${bat.map(p => `
                        <div class="kkMCStat">
                            <span>${esc(p.name)}</span>
                            <b>${p.runs}${p.out ? "" : "*"}</b>
                            <small>(${p.balls})</small>
                        </div>
                    `).join("")}

                </div>

                <div>

                    <small>TOP BOWLERS</small>

                    ${bowl.map(p => `
                        <div class="kkMCStat">
                            <span>${esc(p.name)}</span>
                            <b>${p.wickets}-${p.runs}</b>
                            <small>(${overs(p.balls)})</small>
                        </div>
                    `).join("")}

                </div>

            </div>
        `;
    }

    function summary() {

        const f = fixture;
        const a = f.matchCentre;

        const blocks = a?.innings?.length
            ? a.innings.map((c,i) => c ? `
                ${banner(
                    a.names[i],
                    c.runs,
                    c.wickets,
                    overs(c.balls),
                    i
                )}

                ${highlights(c)}
            ` : "").join("")

            : ["A","B"].map((side,i) => banner(
                f["team"+side].name,
                f["score"+side],
                f["wickets"+side],
                f["overs"+side],
                i
            )).join("");

        return `

            ${blocks}

            <div class="kkMCVerdict">
                ${f.winner
                    ? esc(f.winner.name) + " WON"
                    : "MATCH TIED"}

                ${f.decidedBySuperOver
                    ? " · SUPER OVER"
                    : ""}
            </div>

            ${(f.superOverResults || []).map(r => `
                <p class="kkMCSO">
                    SUPER OVER ${esc(r.round)}:
                    ${esc(r.scoreA)} – ${esc(r.scoreB)}
                    ${r.tied ? " (TIED)" : ""}
                </p>
            `).join("")}

            ${!a?.innings?.length
                ? `<p class="kkMCUnavailable">
                    Detailed statistics were not recorded for this match.
                   </p>`
                : ""}

        `;
    }

    function innings(i) {

        const a = fixture.matchCentre;
        const c = a?.innings?.[i];

        if (!c) {
            return `
                <p class="kkMCUnavailable">
                    Innings scorecard not available.
                </p>
            `;
        }

        const players = batters(c);

        const extras = c.runs - players.reduce(
            (total,p) => total + (p.runs || 0), 0
        );

        return `

            ${banner(
                a.names[i],
                c.runs,
                c.wickets,
                overs(c.balls),
                i
            )}

            <h3>BATTING SCORECARD</h3>

            <div class="kkMCBatGrid">

                ${players.map(p => {

                    const played = appeared(p);

                    return `
                        <div class="kkMCPlayer
                            ${!p.out && played ? "notOut" : ""}">

                            <div>
                                <strong>${esc(p.name)}</strong>

                                <small>
                                    ${!played
                                        ? "NO BALLS RECORDED"
                                        : p.out
                                            ? "OUT"
                                            : "NOT OUT"}
                                </small>
                            </div>

                            ${played ? `
                                <b>${p.runs || 0}</b>
                                <span>${p.balls || 0}</span>
                            ` : ""}

                        </div>
                    `;

                }).join("")}

            </div>

            <div class="kkMCTotals">
                <span>EXTRAS ${extras}</span>

                <span>OVERS ${overs(c.balls)}</span>

                <strong>${c.runs}/${c.wickets}</strong>
            </div>

            <h3>BOWLING SCORECARD</h3>

            <div class="kkMCTable">

                <table>

                    <thead>
                        <tr>
                            <th>Bowler</th>
                            <th>Overs</th>
                            <th>Runs</th>
                            <th>Wickets</th>
                            <th>Economy</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${bowlers(c).map(p => `
                            <tr>
                                <td>${esc(p.name)}</td>
                                <td>${overs(p.balls)}</td>
                                <td>${p.runs}</td>
                                <td>${p.wickets}</td>
                                <td>${p.balls
                                    ? (6*p.runs/p.balls).toFixed(2)
                                    : "—"}</td>
                            </tr>
                        `).join("")}

                    </tbody>

                </table>

            </div>
        `;
    }

    function render() {

        const panel = $("kkMatchCentre");

        panel.innerHTML = `

            <header class="kkMCHead">

                <div>
                    <small>KWICK KRICK · SEASON 9</small>

                    <h1>MATCH CENTRE</h1>

                    <p>${esc(
                        fixture.matchCentre?.venue ||
                        fixture.scheduleVenue ||
                        "Venue not recorded"
                    )}</p>
                </div>

                <button onclick="kkMatchCentre.close()">
                    CLOSE ✕
                </button>

            </header>

            <nav class="kkMCTabs">

                ${["Match Summary","1st Innings","2nd Innings"]
                    .map((name,i) => `
                        <button
                            class="${active===i ? "active" : ""}"
                            onclick="kkMatchCentre.tab(${i})">
                            ${name}
                        </button>
                    `).join("")}

            </nav>

            <main class="kkMCBody">
                ${active===0
                    ? summary()
                    : innings(active-1)}
            </main>

        `;
    }

    function open(index) {

        const f = tournamentFixtures[index];

        if (!f || !f.played) return;

        fixture = f;
        active = 0;

        let panel = $("kkMatchCentre");

        if (!panel) {
            panel = document.createElement("dialog");
            panel.id = "kkMatchCentre";
            panel.setAttribute("aria-label","Match Centre");
            document.body.appendChild(panel);
        }

        render();

        if (!panel.open) panel.showModal();

    }

    const style = document.createElement("style");

    style.textContent = `

        #kkMatchCentre {
            width:min(1120px,95vw);
            max-height:92vh;
            padding:0;
            border:1px solid #516071;
            border-radius:16px;
            background:#0b141e;
            color:#f4f6fa;
            box-sizing:border-box;
            overflow:auto;
            font-family:Inter,Arial,sans-serif;
        }

      @property --kkRadarAngle {
    syntax:"<angle>";
    inherits:false;
    initial-value:0deg;
}

#kkMatchCentre::backdrop {

    background-color:rgba(3,8,15,.89);

    background-image:

        radial-gradient(
            circle closest-side,
            transparent 24%,
            #d4ae4825 25%,
            transparent 26% 49%,
            #d4ae4825 50%,
            transparent 51% 74%,
            #d4ae4835 75%,
            transparent 76% 96%,
            #d4ae4825 97%,
            transparent 98%
        ),

        conic-gradient(
            from var(--kkRadarAngle),
            transparent 0deg 300deg,
            #d4ae4805 320deg,
            #d4ae4830 359deg,
            transparent 360deg
        ),

        radial-gradient(
            circle closest-side,
            transparent 24%,
            #38bdf825 25%,
            transparent 26% 49%,
            #38bdf825 50%,
            transparent 51% 74%,
            #38bdf835 75%,
            transparent 76% 96%,
            #38bdf825 97%,
            transparent 98%
        ),

        conic-gradient(
            from calc(360deg - var(--kkRadarAngle)),
            transparent 0deg 300deg,
            #38bdf805 320deg,
            #38bdf830 359deg,
            transparent 360deg
        ),

        linear-gradient(
            90deg,
            transparent 49.7%,
            #d4ae4830 50%,
            transparent 50.3%
        ),

        linear-gradient(
            0deg,
            transparent 49.7%,
            #38bdf830 50%,
            transparent 50.3%
        );

    background-size:
        250px 250px,
        250px 250px,
        290px 290px,
        290px 290px,
        250px 250px,
        290px 290px;

    background-position:
        8% 32%,
        8% 32%,
        92% 68%,
        92% 68%,
        8% 32%,
        92% 68%;

    background-repeat:no-repeat;

    animation:kkRadarRotation 18s linear infinite;
}

@keyframes kkRadarRotation {
    from {
        --kkRadarAngle:0deg;
    }
    to {
        --kkRadarAngle:360deg;
    }
}

@media(prefers-reduced-motion:reduce) {
    #kkMatchCentre::backdrop {
        animation:none;
    }
}

@media(max-width:1250px) {
    #kkMatchCentre::backdrop {
        background-image:none;
    }
}

        .kkMCHead {
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:16px;
            padding:24px 30px;
            background:linear-gradient(110deg,#202c3e,#101821);
            border-bottom:3px solid #efbf59;
        }

        .kkMCHead h1 {
            font-family:Orbitron,sans-serif;
            color:white;
            font-size:clamp(22px,4vw,36px);
            margin:8px 0;
        }

        .kkMCHead small {
            color:#efbf59;
            letter-spacing:2px;
        }

        .kkMCHead p {
            margin:5px 0;
            text-transform:capitalize;
        }

        .kkMCTabs {
            display:flex;
            border-bottom:1px solid #364555;
            background:#101b26;
        }

        .kkMCTabs button {
            flex:1;
            padding:17px 8px;
            border:0;
            border-bottom:3px solid transparent;
            border-radius:0;
            background:transparent;
            color:#aebac8;
            font-weight:bold;
        }

        .kkMCTabs button.active {
            border-bottom-color:#efbf59;
            background:#202628;
            color:#efbf59;
        }

        .kkMCBody {
            padding:25px;
        }

        .kkMCTeamBar {
            display:flex;
            align-items:center;
            gap:14px;
            padding:15px 20px;
            margin-top:15px;
            border-left:6px solid #efbf59;
            border-radius:6px;
            background:linear-gradient(110deg,var(--team),#162334);
        }

        .kkMCTeamBar strong {
            flex:1;
            color:white;
            text-transform:uppercase;
            font-size:clamp(16px,2.5vw,27px);
            font-family:Orbitron,sans-serif;
        }

        .kkMCTeamBar b {
            font-family:Orbitron,sans-serif;
            font-size:clamp(24px,4vw,40px);
            color:white;
        }

        .kkMCTeamBar span {
            font-size:12px;
            font-weight:bold;
        }

        .kkMCLogo {
            width:50px;
            height:50px;
            object-fit:contain;
        }

        .kkMCHighlights {
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:24px;
            margin:12px 0 28px;
            padding:15px;
        }

        .kkMCHighlights > div > small {
            color:#efbf59;
            letter-spacing:1px;
        }

        .kkMCStat {
            display:grid;
            grid-template-columns:1fr auto auto;
            align-items:center;
            gap:10px;
            padding:10px 0;
            border-bottom:1px solid #344454;
            font-weight:bold;
        }

        .kkMCStat b {
            font-size:22px;
        }

        .kkMCStat small {
            color:#b1bfcc;
        }

        .kkMCVerdict {
            padding:20px;
            color:#efbf59;
            background:#1c2630;
            border-top:2px solid #efbf59;
            font-family:Orbitron,sans-serif;
            font-size:22px;
            text-align:center;
            text-transform:uppercase;
            margin-top:20px;
        }

        .kkMCBatGrid {
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:10px;
        }

        .kkMCPlayer {
            min-height:62px;
            display:flex;
            align-items:center;
            gap:13px;
            padding:12px 15px;
            border:1px solid #344454;
            border-radius:6px;
            background:#152330;
        }

        .kkMCPlayer.notOut {
            border-left:4px solid #efbf59;
            background:#283127;
        }

        .kkMCPlayer > div {
            flex:1;
        }

        .kkMCPlayer strong {
            display:block;
            font-size:17px;
            text-transform:uppercase;
        }

        .kkMCPlayer small {
            color:#a3b4c3;
            font-size:11px;
        }

        .kkMCPlayer b {
            font-size:26px;
        }

        .kkMCTotals {
            display:flex;
            justify-content:space-between;
            align-items:center;
            padding:16px;
            margin-top:16px;
            background:#1b2a39;
        }

        .kkMCTotals strong {
            font-size:30px;
            color:#efbf59;
        }

        .kkMCTable {
            overflow:auto;
        }

        #kkMatchCentre table {
            width:100%;
            border-collapse:collapse;
        }

        #kkMatchCentre th,
        #kkMatchCentre td {
            padding:13px;
            text-align:left;
            border-bottom:1px solid #344454;
        }

        #kkMatchCentre th {
            background:#1b2a39;
            color:#efbf59;
        }

        .kkMCUnavailable,
        .kkMCSO {
            text-align:center;
            color:#b1bfcc;
        }

        @media(max-width:650px) {

            .kkMCHighlights,
            .kkMCBatGrid {
                grid-template-columns:1fr;
            }

            .kkMCBody {
                padding:12px;
            }

            .kkMCTeamBar {
                padding:12px;
                gap:8px;
            }

            .kkMCLogo {
                width:32px;
                height:32px;
            }

        }

    `;

    document.head.appendChild(style);

    window.kkMatchCentre = {

        open,

        tab(i) {
            if (![0,1,2].includes(i)) return;
            active = i;
            render();
        },

        close() {
            $("kkMatchCentre")?.close();
        }

    };

})();
