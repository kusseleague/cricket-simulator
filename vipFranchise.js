/* KWICK KRICK — VIP FRANCHISE DIRECTORY */
/* Presentation only. Match engine unchanged. */

(() => {
    "use strict";

    const teams = [
        {
            name: "Punjab Blazers",
            short: "PB",
            owner: "Baljot Athwal",
            captain: "MS Dhoni",
            ground: "Abu Dhabi",
            titles: ["SZN 1"],
            logo: "punjabblazersFirefly",
            primary: "#b61225",
            secondary: "#d9a441",
            accent: "#070707"
        },
        {
            name: "Black Kites",
            short: "BK",
            owner: "Arit Singh",
            captain: "Hashim Amla",
            ground: "Chennai",
            titles: ["SZN 4", "SZN 6"],
            logo: "blackkitesFirefly",
            primary: "#161616",
            secondary: "#f4cf32",
            accent: "#b91024"
        },
        {
            name: "Milano Gladiators",
            short: "MG",
            owner: "Sumit Singh Bhela",
            captain: "Rohit Sharma",
            ground: "Milano",
            titles: ["SZN 7", "SZN 8"],
            logo: "milanogladiatorsFirefly",
            primary: "#a00819",
            secondary: "#e71930",
            accent: "#090909",
            defending: true
        },
        {
            name: "Doaba Royal Eagles",
            short: "DRE",
            owner: "Aarondeep Grewal",
            captain: "David Warner",
            ground: "Mumbai",
            titles: [],
            logo: "doabaroyaleaglesFirefly",
            primary: "#063c85",
            secondary: "#32cfff",
            accent: "#ff781c"
        },
        {
            name: "The Vale Titans",
            short: "VT",
            owner: "Sahib Singh Gill",
            captain: "Matthew Hayden",
            ground: "New York & The Vale",
            titles: ["SZN 5"],
            logo: "valetitansFirefly",
            primary: "#073c36",
            secondary: "#e5b74a",
            accent: "#d7ad27"
        },
        {
            name: "Pathans",
            short: "PT",
            owner: "Faizan Gul",
            captain: "Virat Kohli",
            ground: "Dubai",
            titles: ["SZN 2", "SZN 3"],
            logo: "pathansFirefly",
            primary: "#15442e",
            secondary: "#e6bb55",
            accent: "#ffffff"
        }
    ];

    function initVIP() {

        const vip = document.querySelector(
            '#kkTournamentUI [data-kk-screen="vip-open"]'
        );

        if (!vip || document.getElementById("kkFranchiseDirectory")) {
            return;
        }

        const directory = document.createElement("section");
        directory.id = "kkFranchiseDirectory";

        vip.appendChild(directory);

        function theme(team) {
            return `
                --team-primary:${team.primary};
                --team-secondary:${team.secondary};
                --team-accent:${team.accent};
            `;
        }

        function crest(team) {
            return `
                <div class="kkFranchiseCrest">
                    <span>${team.short}</span>
                    <img
                        data-franchise-logo="${team.logo}"
                        alt="${team.name} logo"
                        hidden
                    >
                </div>
            `;
        }

        function stars(team) {
            return `
                <div class="kkFranchiseStars"
                     aria-label="${team.titles.length} championships">
                    ${"★".repeat(team.titles.length)}
                </div>
            `;
        }

        function loadLogos() {

            directory.querySelectorAll(
                "[data-franchise-logo]"
            ).forEach(img => {

                const extensions = [
                    "webp", "png", "jpg", "jpeg"
                ];

                let index = 0;

                function tryNext() {

                    if (index >= extensions.length) {
                        img.hidden = true;
                        return;
                    }

                    img.src =
                        img.dataset.franchiseLogo +
                        "." + extensions[index++];

                }

                img.onerror = tryNext;

                img.onload = () => {
                    img.hidden = false;
                    img.previousElementSibling.hidden = true;
                };

                tryNext();

            });
        }

        function showTeams() {

            directory.innerHTML = `
                <h2>Official Franchises</h2>
                <p class="kkFranchiseSubtitle">
                    Season 9 · Select a franchise
                </p>

                <div class="kkFranchiseGrid">
                    ${teams.map((team, i) => `
                        <button
                            type="button"
                            class="kkFranchiseCard"
                            data-franchise="${i}"
                            style="${theme(team)}">

                            ${stars(team)}
                            ${crest(team)}

                            <div class="kkFranchiseName">
                                ${team.name}
                            </div>

                            <div class="kkFranchiseOwner">
                                ${team.owner}
                            </div>

                            ${team.defending ?
                                `<span class="kkChampionBadge">
                                    DEFENDING CHAMPIONS
                                </span>` : ""}
                        </button>
                    `).join("")}
                </div>
            `;

            loadLogos();
        }

        function showTeam(index) {

            const team = teams[index];
            if (!team) return;

            directory.innerHTML = `
                <button
                    type="button"
                    class="kkFranchiseBack"
                    data-franchise-back>
                    ← All franchises
                </button>

                <div class="kkFranchiseHero"
                     style="${theme(team)}">

                    <div>
                        ${stars(team)}

                        <h2>${team.name}</h2>

                        ${team.defending ?
                            `<span class="kkChampionBadge">
                                DEFENDING CHAMPIONS
                            </span>` : ""}
                    </div>

                    ${crest(team)}
                </div>

                <div class="kkFranchiseInfo">
                    <div>
                        <small>OWNER</small>
                        <strong>${team.owner}</strong>
                    </div>
                    <div>
                        <small>CAPTAIN</small>
                        <strong>${team.captain}</strong>
                    </div>
                    <div>
                        <small>HOME GROUND</small>
                        <strong>${team.ground}</strong>
                    </div>
                    <div>
                        <small>CHAMPIONSHIPS</small>
                        <strong>
                            ${team.titles.length ?
                                team.titles.join(" · ") :
                                "No titles yet"}
                        </strong>
                    </div>
                </div>
            `;

            loadLogos();
            directory.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        directory.addEventListener("click", e => {

            const card = e.target.closest("[data-franchise]");

            if (card) {
                showTeam(Number(card.dataset.franchise));
                return;
            }

            if (e.target.closest("[data-franchise-back]")) {
                showTeams();
            }

        });

        showTeams();
    }

  function startVIP() {

    initVIP();

    if (document.getElementById("kkFranchiseDirectory")) {
        return;
    }

    const observer = new MutationObserver(() => {

        initVIP();

        if (document.getElementById("kkFranchiseDirectory")) {
            observer.disconnect();
        }

    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startVIP);
} else {
    startVIP();
}

})();
