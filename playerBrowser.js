/* KWICK KRICK — PLAYER DATABASE */
/* Read-only catalogue. S9 engine unchanged. */

(() => {
    "use strict";

    const aliases = {
        "KL Rahul": "Kannur Lokesh Rahul",
        "MS Dhoni": "Mahendra Singh Dhoni",
        "AB de Villiers": "Abraham Benjamin de Villiers",
        "DJ Bravo": "Dwayne Bravo",
        "MD Rizwan": "Mohammad Rizwan",
        "MD Amir": "Mohammad Amir",
        "S. Dhawan": "Shikhar Dhawan",
        "W. SAHA": "Wriddhiman Saha",
        "VC Varun": "Varun Chakravarthy"
    };

    const fullName = p => aliases[p.name] || p.name;

    const escape = v => String(v ?? "").replace(
        /[&<>"']/g,
        c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[c]
    );

    const fmt = n => Number.isFinite(n)
        ? n.toFixed(2) : "—";

    const count = n => Number.isFinite(n)
        ? n.toLocaleString("en-GB") : "—";

    let panel;
    let records = [];
    let loading = false;
    let loaded = false;
    let source = "historical";

    function historicalReady() {
        return typeof seasonX !== "undefined" &&
            typeof seasonX.player === "function";
    }

    function loadHistorical() {
        if (historicalReady()) {
            return Promise.resolve(true);
        }

        return new Promise(resolve => {

            const existing = document.querySelector(
                'script[src="SeasonXonwards.js"]'
            );

            if (existing) {
                resolve(historicalReady());
                return;
            }

            const script = document.createElement("script");

            script.src = "SeasonXonwards.js";

            script.onload = () => {
                resolve(historicalReady());
            };

            script.onerror = () => {
                script.remove();
                resolve(false);
            };

            document.head.appendChild(script);
        });
    }

    function buildRecords() {

        const roster = typeof players !== "undefined"
            ? players : [];

        records = roster.map(p => {

            let bat = null;
            let bowl = null;

            if (historicalReady()) {
                bat = seasonX.player(p.name, "batting");
                bowl = seasonX.player(p.name, "bowling");
            }

            return {
                p,
                name: fullName(p),

                runs: bat?.matched && bat.deliveries > 0
                    ? bat.runs : null,

                wickets: bowl?.matched && bowl.deliveries > 0
                    ? bowl.wickets : null,

                historical: {
                    avg: bat?.average,
                    sr: bat?.strikeRate,
                    bowlAvg: bowl?.average,
                    econ: bowl?.economy,
                    bowlSR: bowl?.strikeRate
                },

                season9: {
                    avg: p.battingAverage,

                    sr: Number.isFinite(p.runsPerBall)
                        ? p.runsPerBall * 100 : null,

                    bowlAvg: p.bowlingAverage,
                    econ: p.economy,
                    bowlSR: p.bowlingStrikeRate
                }
            };
        });
    }

    function render() {

        const query = panel.querySelector("#kkPBSearch")
            .value.trim().toLowerCase();

        const role = panel.querySelector("#kkPBRole").value;
        const sort = panel.querySelector("#kkPBSort").value;

        const filtered = records.filter(r =>
            (role === "all" || r.p.role === role) &&
            (r.name + " " + r.p.name)
                .toLowerCase().includes(query)
        );

        filtered.sort((a, b) => {

            if (sort === "runs") {
                return (b.runs ?? -1) - (a.runs ?? -1);
            }

            if (sort === "wickets") {
    return (b.wickets ?? -1) - (a.wickets ?? -1);
}
            
            if (sort === "bat") {
                return b.p.bat - a.p.bat;
            }

            if (sort === "bowl") {
                return b.p.bowl - a.p.bowl;
            }

            return a.name.localeCompare(b.name);
        });

        panel.querySelector("#kkPBCount").textContent =
            filtered.length + " / " +
            records.length + " players";

        panel.querySelector("#kkPBRows").innerHTML =
            filtered.map(r => {

                const s = r[source];

                return `
                    <tr>
                        <td>
                            <strong>${escape(r.name)}</strong>

                            ${r.name !== r.p.name ?
                                '<small>' +
                                escape(r.p.name) +
                                '</small>' : ''}
                        </td>

                        <td>
                            <span class="kkPBRole">
                                ${escape(r.p.role)}
                            </span>
                        </td>

                        <td>${count(r.runs)}</td>
                        <td>${fmt(s.avg)}</td>
                        <td>${fmt(s.sr)}</td>
                        <td>${count(r.wickets)}</td>
                        <td>${fmt(s.bowlAvg)}</td>
                        <td>${fmt(s.econ)}</td>
                        <td>${fmt(s.bowlSR)}</td>

                        <td>
                            <b class="kkPBRating">
                                ${count(r.p.bat)}
                            </b>
                        </td>

                        <td>
                            <b class="kkPBRating">
                                ${count(r.p.bowl)}
                            </b>
                        </td>
                    </tr>
                `;

            }).join("") ||
            '<tr><td colspan="11">No matching players.</td></tr>';

        panel.querySelectorAll("[data-pb-source]")
            .forEach(button => {

                button.setAttribute(
                    "aria-pressed",
                    String(button.dataset.pbSource === source)
                );

            });
    }

    function createPanel() {

        panel = document.createElement("dialog");
        panel.id = "kkPlayerBrowser";

        panel.setAttribute(
            "aria-labelledby", "kkPBTitle"
        );

        panel.innerHTML = `
            <div class="kkPBContainer">

                <header class="kkPBHeader">

                    <div>
                        <h1 id="kkPBTitle">Player Database</h1>
                        <p>
                            Season 9 squad · Season X research archive
                        </p>
                    </div>

                    <button type="button" id="kkPBClose">
                        ← Main menu
                    </button>

                </header>

                <div class="kkPBToolbar">

                    <input id="kkPBSearch"
                        type="search"
                        placeholder="Search players…"
                        aria-label="Search players">

                    <select id="kkPBRole"
                        aria-label="Filter by role">

                        <option value="all">All roles</option>
                        <option value="Batsman">Batsmen</option>
                        <option value="Wicketkeeper">Wicketkeepers</option>
                        <option value="All Rounder">All-rounders</option>
                        <option value="Bowler">Bowlers</option>

                    </select>

                    <select id="kkPBSort"
                        aria-label="Sort players">

                        <option value="name">Name A–Z</option>
                        <option value="runs">Most recorded runs</option>
                        <option value="wickets">Most recorded wickets</option>
                        <option value="bat">Highest batting rating</option>
                        <option value="bowl">Highest bowling rating</option>

                    </select>

                </div>

                <div class="kkPBTabs">

                    <button type="button"
                        data-pb-source="historical">
                        Historical T20 stats
                    </button>

                

                </div>

                <div class="kkPBMeta">

                    <span id="kkPBCount"></span>
                    <span id="kkPBStatus" role="status"></span>

                </div>

                <div class="kkPBTableWrap">

                    <table>

                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Role</th>
                                <th>Recorded runs</th>
                                <th>Bat avg</th>
                                <th>Bat SR</th>
                                <th>Recorded wkts</th>
                                <th>Bowl avg</th>
                                <th>Economy</th>
                                <th>Bowl SR</th>
                                <th>S9 BAT</th>
                                <th>S9 BOWL</th>
                            </tr>
                        </thead>

                        <tbody id="kkPBRows"></tbody>

                    </table>

                </div>

                <footer class="kkPBNote">

                    Historical totals cover the imported
                    <a href="https://cricsheet.org/"
                        target="_blank"
                        rel="noopener noreferrer">
                        Cricsheet
                    </a>
                    matches, not complete career totals.

                    Ratings are Season 9 ratings in both views.
                    No simulator data is changed.
                    — = unavailable.

                </footer>

            </div>
        `;

        document.body.appendChild(panel);

        panel.querySelector("#kkPBClose").onclick =
            () => panel.close();

        panel.querySelector("#kkPBSearch")
            .addEventListener("input", render);

        panel.querySelector("#kkPBRole")
            .addEventListener("change", render);

        panel.querySelector("#kkPBSort")
            .addEventListener("change", render);

        panel.querySelectorAll("[data-pb-source]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    source = button.dataset.pbSource;
                    render();

                });

            });
    }

    window.kkOpenPlayers = async function () {

        if (!panel) createPanel();

        if (!panel.open) panel.showModal();

        if (loading || loaded) {
            render();
            return;
        }

        loading = true;

        panel.querySelector("#kkPBStatus").textContent =
            "Loading historical archive…";

        buildRecords();
        render();

        try {

            loaded = await loadHistorical();

            buildRecords();

            if (!loaded) source = "season9";

            panel.querySelector("#kkPBStatus").textContent =
                loaded ? "" :
                "Historical archive unavailable · showing Season 9";

        } catch (error) {

            source = "season9";

            panel.querySelector("#kkPBStatus").textContent =
                "Unable to read historical archive · showing Season 9";

        } finally {

            loading = false;
            render();

        }
    };

})();
