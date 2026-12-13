/* KWICK KRICK — VIP LEAGUE DASHBOARD */
/* Reuses Tournament HQ. No match engine changes. */

(() => {
    "use strict";

    const VIP_CODE = "STP-2026-368A271D008D145D";

    const $ = id => document.getElementById(id);

    let active = false;
    let directoryHome = null;

    function isVipLoaded() {

        return window.stumpsTournamentSaves?.currentCode?.()
            === VIP_CODE &&
            typeof tournamentTeams !== "undefined" &&
            tournamentTeams.length === 6;

    }

    function refresh() {

        if (!active) return;

        const ready = isVipLoaded();

        const dashboard = document.querySelector(
            '#kkTournamentUI [data-kk-screen="dashboard"]'
        );

        if (!dashboard) return;

        $("kkDashMetrics").hidden = !ready;
        $("kkDashMeta").hidden = !ready;

        dashboard.querySelectorAll(
            "#kkTabRail [data-kk-tab]"
        ).forEach(button => {

            button.disabled = !ready &&
                button.dataset.kkTab !== "teams";

        });

        const save = dashboard.querySelector(
            '[data-kk-action="save"]'
        );

        if (save) save.disabled = !ready;

        $("kkVipLeagueMessage").textContent = ready
            ? "Season 9 league loaded. Your schedule and progress are ready."
            : "Import your Season 9 tournament backup or resume your browser save.";
    }

    function enter() {

        if (active) return true;

        const directory = $("kkFranchiseDirectory");
        const nav = $("kkTabRail");

        const dashboard = document.querySelector(
            '#kkTournamentUI [data-kk-screen="dashboard"]'
        );

        if (!directory || !nav || !dashboard) return false;

        directoryHome = directory.parentElement;

        active = true;

        // Return to the franchise overview.
        directory.querySelector("[data-franchise-back]")?.click();

        // Add the exclusive VIP Teams tab.
        const tab = document.createElement("button");

        tab.type = "button";
        tab.id = "kkVipTeamsTab";
        tab.dataset.kkTab = "teams";
        tab.setAttribute("aria-selected", "false");
        tab.textContent = "TEAMS";

        nav.prepend(tab);

        // Add the Teams panel.
        const panel = document.createElement("div");

        panel.id = "kkVipTeamsPanel";
        panel.dataset.kkPanel = "teams";

        panel.innerHTML = `
            <div class="kkPanel">

                <h3>Season 9 save</h3>

                <p id="kkVipLeagueMessage"
                   role="status"></p>

                <div class="kkToolbar">

                    <label>
                        Import Season 9 JSON

                        <input id="kkVipLeagueFile"
                            type="file"
                            accept=".json,application/json">
                    </label>

                    <button type="button"
                        class="kkBtn ghost"
                        id="kkVipLeagueResume">

                        Resume browser save

                    </button>

                </div>

            </div>
        `;

        // Reuse the existing franchise cards.
        panel.append(directory);
        nav.after(panel);

        dashboard.querySelector(
            ".kkDashHead h2"
        ).textContent = "SEASON 9 LEAGUE HQ";

        dashboard.querySelector(
            ".kkDashHead .kkEyebrow"
        ).textContent = "VIP CLUBHOUSE";

        const home = dashboard.querySelector(
            '[data-kk-action="home"]'
        );

        home.dataset.kkAction = "lock";
        home.textContent = "Lock & return";

        // IMPORT OFFICIAL SEASON 9 SAVE

        $("kkVipLeagueFile").addEventListener(
            "change", async event => {

            const input = event.target;
            const file = input.files[0];

            if (!file) return;

            try {

                const data = JSON.parse(await file.text());

                if (data.code !== VIP_CODE) {
                    throw Error(
                        "This is not the official Season 9 save."
                    );
                }

                if (!active) return;

                await window.stumpsTournamentSaves.importBackup(file);

                refresh();

                if (active && !isVipLoaded()) {

                    $("kkVipLeagueMessage").textContent =
                        $("stumpsSaveStatus")?.textContent ||
                        "Season 9 could not be loaded.";

                }

            } catch (error) {

                if (active && $("kkVipLeagueMessage")) {

                    $("kkVipLeagueMessage").textContent =
                        error.message;

                }

            } finally {

                input.value = "";

            }

        });

        // RESUME EXISTING BROWSER SAVE

        $("kkVipLeagueResume").addEventListener(
            "click", () => {

            if (!active) return;

            window.stumpsTournamentSaves.load(VIP_CODE);

            refresh();

            if (!isVipLoaded()) {

                $("kkVipLeagueMessage").textContent =
                    "No Season 9 save in this browser. Import your JSON.";

            }

        });

        refresh();

        return true;

    }

    function leave() {

        if (!active) return;

        const directory = $("kkFranchiseDirectory");

        if (directory && directoryHome) {
            directoryHome.append(directory);
        }

        $("kkVipTeamsPanel")?.remove();
        $("kkVipTeamsTab")?.remove();

        const dashboard = document.querySelector(
            '#kkTournamentUI [data-kk-screen="dashboard"]'
        );

        if (dashboard) {

            dashboard.querySelector(
                ".kkDashHead h2"
            ).textContent = "TOURNAMENT HQ";

            dashboard.querySelector(
                ".kkDashHead .kkEyebrow"
            ).textContent = "Competition dashboard";

            const lock = dashboard.querySelector(
                '[data-kk-action="lock"]'
            );

            if (lock) {

                lock.dataset.kkAction = "home";
                lock.textContent = "Tournament menu";

            }

            dashboard.querySelectorAll(
                "#kkTabRail button"
            ).forEach(button => {

                button.disabled = false;

            });

            const save = dashboard.querySelector(
                '[data-kk-action="save"]'
            );

            if (save) save.disabled = false;

            $("kkDashMetrics").hidden = false;
            $("kkDashMeta").hidden = false;

        }

        active = false;

    }

    window.kkVipLeague = Object.freeze({

        enter,
        leave,
        refresh,
        isVipLoaded,

        isActive: () => active,

        isVipCode: code => code === VIP_CODE,

        allowTab: tab =>
            !active || tab === "teams" || isVipLoaded()

    });

})();
