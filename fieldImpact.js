// KWICK KRICK SIM — TACTICAL FIELD IMPACT
// Season 9 generates the delivery first.
// Fielding is a small tactical overlay.

(() => {
    const clamp = (n, min, max) =>
        Math.max(min, Math.min(max, n));

    const weight = (positions, weights) =>
        positions.reduce(
            (sum, id) => sum + (weights[id] || 0), 0
        );

    window.kkFieldSimulateBall = function (
        batsman, bowler, context, freeHit = false
    ) {
        const result = s9SimulateBall(
            batsman, bowler, context
        );

        // Extras, sixes and three-run shots are unchanged.
        if (!["W", 0, 1, 2, 4].includes(result)) return result;

        const field = window.kkFieldPlacement?.getState?.();

        if (!field || field.positions?.length !== 9 ||
            field.baseline?.length !== 9) return result;

        const actual = field.positions;
        const baseline = field.baseline;

        // Balanced field preserves original Season 9 outcomes.
        if (actual.every(id => baseline.includes(id))) {
            return result;
        }

        const spin =
            s9GetBowlingStyle(bowler).includes("spin");

        const death = field.phase === "death";

        const aggression =
            s9GetBattingProfile(batsman).aggression / 100;

        // CLOSE CATCHING

        const catching = {
            slip: spin ? 0.65 : 1.00,
            gully: spin ? 0.20 : 0.85,
            point: 0.18,
            cover: 0.22,
            midOff: 0.25,
            midOn: 0.25,
            midwicket: spin ? 0.35 : 0.20,
            squareLeg: 0.18,
            shortFine: 0.10,
            longOff: 0.10,
            longOn: 0.10,
            deepMid: 0.10
        };

        // BOUNDARY PROTECTION

        const boundary = {
            deepThird: spin ? 0.55 : 1.10,
            deepPoint: 0.90,
            deepCover: 1.00,
            longOff: death ? 1.30 : 1.05,
            longOn: death || spin ? 1.30 : 1.05,
            deepMid: death || spin ? 1.35 : 1.05,
            deepSquare: 1.10,
            fineLeg: spin ? 0.65 : 1.10
        };

        // INNER RING PROTECTION

        const ring = {
            gully: 0.25,
            point: 1.00,
            cover: 1.00,
            midOff: 0.95,
            midOn: 0.95,
            midwicket: 1.05,
            squareLeg: 0.90,
            shortFine: 0.65
        };

        const delta = (weights, normaliser) =>
            clamp(
                (weight(actual, weights) -
                 weight(baseline, weights)) / normaliser,
                -1, 1
            );

        const catchDelta = delta(catching, 1.65);
        const boundaryDelta = delta(boundary, 2.50);
        const ringDelta = delta(ring, 2.80);

        const attackFactor = 0.75 + aggression * 0.25;

        const roll = Math.random();

        // WICKET OPPORTUNITIES

        if (result === "W") {
            if (!freeHit &&
                roll < 0.08 * Math.max(0, -catchDelta)) {
                return 0;
            }

            return result;
        }

        // ATTACKING FIELD / AVAILABLE SINGLES

        if (result === 0) {

            const wicketChance = freeHit ? 0 :
                0.012 * Math.max(0, catchDelta);

            if (roll < wicketChance) return "W";

            if (roll < wicketChance +
                0.045 * Math.max(0, -ringDelta)) {
                return 1;
            }
        }

        // INNER RING SAVES A SINGLE

        if (result === 1 &&
            roll < 0.06 * Math.max(0, ringDelta)) {
            return 0;
        }

        // BOUNDARY FIELDER SAVES TWO RUNS

        if (result === 4 &&
            roll < 0.08 * attackFactor *
                Math.max(0, boundaryDelta)) {
            return 2;
        }

        // GAP IN BOUNDARY COVERAGE

        if (result === 2 &&
            roll < 0.055 * attackFactor *
                Math.max(0, -boundaryDelta)) {
            return 4;
        }

        return result;
    };
})();
