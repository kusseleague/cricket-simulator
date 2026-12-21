// KWICK KRICK — VIP CAPTAIN HEAD-TO-HEAD INTRO

(() => {
    "use strict";

    const owners = {
        arit: "arit",
        aritsingh: "arit",
        blackkites: "arit",

        aaron: "aaron",
        aarondeep: "aaron",
        aarondeepgrewal: "aaron",
        doabaroyaleagles: "aaron",

        sumit: "sumit",
        sumitsinghbhela: "sumit",
        milanogladiators: "sumit",
        milangladiators: "sumit",

        sahib: "sahib",
        sahibsinghgill: "sahib",
        valetitans: "sahib",
        thevaletitans: "sahib",

        baljot: "baljot",
        baljotathwal: "baljot",
        balli: "baljot",
        punjabblazers: "baljot",

        faizan: "faizan",
        faizangul: "faizan",
        pathans: "faizan"
    };

    const owner = name =>
        owners[String(name || "").toLowerCase()
            .replace(/[^a-z]/g, "")];

    let busy = false;

    // =============================
    // CINEMATIC PRESENTATION
    // =============================

    const style = document.createElement("style");

    style.textContent = `
        #kkVipMatchIntro {
            width: 100vw;
            max-width: none;
            height: 100dvh;
            max-height: none;
            box-sizing: border-box;
            margin: 0;
            padding: 20px;
            border: 0;
            background: #050507;
            color: #fff;
            overflow: hidden;
        }

        #kkVipMatchIntro[open] {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 18px;
            animation: kkVipFade .45s ease both;
        }

        #kkVipMatchIntro::backdrop {
            background: #050507;
        }

        #kkVipMatchIntro .kkVipArtwork {
            display: block;
            width: min(100%, 1500px);
            max-height: 82dvh;
            object-fit: contain;
            animation: kkVipReveal 1.15s
                cubic-bezier(.2,.7,.2,1) both;
        }

        #kkVipMatchIntro .kkVipArtwork[hidden] {
            display: none;
        }

        #kkVipMatchIntro .kkVipProceed {
            flex-shrink: 0;
            padding: 14px 30px;
            background: #efba4c;
            color: #101010;
            border: 1px solid #ffe3a0;
            border-radius: 6px;
            font-weight: 900;
            letter-spacing: .08em;
            cursor: pointer;
        }

        @keyframes kkVipFade {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @keyframes kkVipReveal {
            from {
                opacity: 0;
                transform: scale(.94);
            }

            to {
                opacity: 1;
                transform: scale(1);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #kkVipMatchIntro[open],
            #kkVipMatchIntro .kkVipArtwork {
                animation: none;
            }
        }
    `;

    document.head.append(style);

    // =============================
    // VIP FIXTURE INTRO
    // =============================

    function open(fixture, onContinue) {

        if (!window.kkVipLeague?.isActive?.() ||
            !window.kkVipLeague?.isVipLoaded?.() ||
            !fixture || fixture.played ||
            fixture.stage !== "group") return false;

        const home = owner(fixture.teamA?.name);
        const away = owner(fixture.teamB?.name);

        if (!home || !away || home === away) {
            return false;
        }

        if (busy) return true;

        busy = true;

        const base = home + away + "9";

        const dialog = document.createElement("dialog");

        dialog.id = "kkVipMatchIntro";

        dialog.setAttribute(
            "aria-label",
            "Captain head-to-head"
        );

        dialog.innerHTML = `
            <div class="kkVipLoading" role="status">
                Loading match preview…
            </div>

            <img class="kkVipArtwork" hidden
                 alt="Captain head-to-head match artwork">

            <button class="kkVipProceed" type="button">
                PROCEED TO TOSS →
            </button>
        `;

        document.body.append(dialog);

        const image =
            dialog.querySelector(".kkVipArtwork");

        const loading =
            dialog.querySelector(".kkVipLoading");

        const button =
            dialog.querySelector(".kkVipProceed");

        let finished = false;
        let timer;

        function finish() {

            if (finished) return;

            finished = true;

            clearTimeout(timer);

            image.onload = null;
            image.onerror = null;

            if (dialog.open) dialog.close();

            dialog.remove();

            busy = false;

            if (window.kkVipLeague?.isActive?.() &&
                window.kkVipLeague?.isVipLoaded?.() &&
                !fixture.played) {

                onContinue();

            }
        }

        button.addEventListener("click", finish);

        dialog.addEventListener("cancel", event => {

            event.preventDefault();

            finish();

        });

        try {

            dialog.showModal();

        } catch (error) {

            dialog.remove();
            busy = false;

            return false;
        }

        // Support both JPEG filename extensions.

        const extensions = [".jpg", ".jpeg"];

        let attempt = 0;

        image.onload = () => {

            clearTimeout(timer);

            loading.hidden = true;
            image.hidden = false;

        };

        image.onerror = () => {

            attempt++;

            if (attempt < extensions.length) {

                image.src = base + extensions[attempt];

            } else {

                finish();

            }
        };

        timer = setTimeout(finish, 8000);

        image.src = base + extensions[0];

        return true;
    }

    window.kkVipMatchIntro = { open };

})();
