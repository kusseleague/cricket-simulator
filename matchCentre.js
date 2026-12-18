/* KWICK KRICK — MATCH CENTRE */

(() => {
    "use strict";

    const esc = v => String(v ?? "—").replace(/[&<>"']/g, c => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;",
        '"':"&quot;", "'":"&#39;"
    }[c]));

    const overs = b => `${Math.floor(b / 6)}.${b % 6}`;

    function scorecard(c, name) {

        const batting = c.lineup.map(n => {

            const s = c.batters[n] || {};

            return `
                <tr>
                    <td>${esc(n)}${s.out ? "" : "*"}</td>
                    <td>${s.runs || 0}</td>
                    <td>${s.balls || 0}</td>
                    <td>${s.fours || 0}</td>
                    <td>${s.sixes || 0}</td>
                    <td>${s.balls
                        ? (100 * s.runs / s.balls).toFixed(2)
                        : "—"}</td>
                </tr>
            `;
        }).join("");

        const bowling = c.bowlLineup.filter(n => {

            const s = c.bowlers[n];

            return s && (s.balls > 0 || s.runs > 0);

        }).map(n => {

            const s = c.bowlers[n];

            return `
                <tr>
                    <td>${esc(n)}</td>
                    <td>${overs(s.balls)}</td>
                    <td>${s.runs}</td>
                    <td>${s.wickets}</td>
                    <td>${s.balls
                        ? (6 * s.runs / s.balls).toFixed(2)
                        : "—"}</td>
                </tr>
            `;
        }).join("");

        return `
            <section class="kkMCSection">

                <h2>${esc(name)} — ${c.runs}/${c.wickets}</h2>
                <p>${overs(c.balls)} overs</p>

                <h3>Batting</h3>

                <table>
                    <thead>
                        <tr>
                            <th>Batter</th>
                            <th>R</th><th>B</th>
                            <th>4s</th><th>6s</th><th>SR</th>
                        </tr>
                    </thead>
                    <tbody>${batting}</tbody>
                </table>

                <h3>Bowling</h3>

                <table>
                    <thead>
                        <tr>
                            <th>Bowler</th>
                            <th>O</th><th>R</th>
                            <th>W</th><th>ER</th>
                        </tr>
                    </thead>
                    <tbody>${bowling}</tbody>
                </table>

            </section>
        `;
    }

    function open(index) {

        const f = tournamentFixtures[index];

        if (!f || !f.played) return;

        const a = f.matchCentre;

        let panel = document.getElementById("kkMatchCentre");

        if (!panel) {

            panel = document.createElement("dialog");
            panel.id = "kkMatchCentre";
            document.body.appendChild(panel);

        }

        panel.innerHTML = `

            <button class="kkBtn ghost"
                onclick="kkMatchCentre.close()">
                ← Match calendar
            </button>

            <h1>MATCH CENTRE</h1>

            <p>${esc(a?.venue || f.scheduleVenue || "Venue not recorded")}</p>

            <div class="kkMCScores">

                <div>
                    <h3>${esc(f.teamA.name)}</h3>
                    <strong>${esc(f.scoreA)}/${esc(f.wicketsA)}</strong>
                    <p>${esc(f.oversA)} overs</p>
                </div>

                <div>
                    <h3>${esc(f.teamB.name)}</h3>
                    <strong>${esc(f.scoreB)}/${esc(f.wicketsB)}</strong>
                    <p>${esc(f.oversB)} overs</p>
                </div>

            </div>

            <h3 class="kkMCResult">
                ${f.winner ? esc(f.winner.name) + " won" : "Match tied"}
                ${f.decidedBySuperOver ? " · Super Over" : ""}
            </h3>

            ${(f.superOverResults || []).map(r => `
                <p>Super Over ${esc(r.round)}:
                    ${esc(r.scoreA)} – ${esc(r.scoreB)}
                    ${r.tied ? "(Tied)" : ""}
                </p>
            `).join("")}

            ${a?.innings?.length
                ? a.innings.map((c,i) =>
                    c ? scorecard(c,a.names[i]) : ""
                ).join("")
                : `<p>Detailed statistics were not recorded for this match.</p>`
            }

        `;

        panel.showModal();

    }

    const style = document.createElement("style");

    style.textContent = `

        #kkMatchCentre {
            width:min(1000px,94vw);
            max-height:90vh;
            padding:28px;
            border:1px solid #475569;
            border-radius:16px;
            background:#111b26;
            color:#f1f5f9;
            overflow:auto;
            box-sizing:border-box;
        }

        #kkMatchCentre::backdrop {
            background:rgba(0,0,0,.8);
        }

        #kkMatchCentre h1 {
            color:#f3bf5c;
            text-align:center;
        }

        .kkMCScores {
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:14px;
        }

        .kkMCScores > div {
            background:#192736;
            border:1px solid #38495b;
            border-radius:10px;
            padding:20px;
            text-align:center;
        }

        .kkMCScores strong {
            font-size:36px;
        }

        .kkMCResult {
            color:#90e0b2;
            text-align:center;
        }

        .kkMCSection {
            margin-top:24px;
            padding:18px;
            border:1px solid #38495b;
            border-radius:12px;
            overflow-x:auto;
        }

        #kkMatchCentre table {
            width:100%;
            border-collapse:collapse;
            margin-bottom:20px;
        }

        #kkMatchCentre th,
        #kkMatchCentre td {
            padding:12px;
            border-bottom:1px solid #344454;
            text-align:left;
        }

        #kkMatchCentre th {
            color:#f3bf5c;
            background:#192736;
        }
    `;

    document.head.appendChild(style);

    window.kkMatchCentre = {
        open,
        close: () => document.getElementById("kkMatchCentre")?.close()
    };

})();
