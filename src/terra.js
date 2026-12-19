// Terra-Leinwand – Animationsschichten statt dynamischer Kachel-IDs.
// Die Karte enthält die 21 Phasen im Ordner "above".
(() => {
    const X = 62, Y = 23;
    const SENSOR = { x: (X + 6) * 32, y: (Y + 11) * 32, r: 96 };
    const STEP_MS = 100;
    const HOLD_MS = 5000;
    const LAST_FRAME = 20;
    const layerName = n => n === 0
        ? "above/TerraLeinwand"
        : "above/TerraLeinwand_" + String(n).padStart(2, "0");

    const nearSensor = p => !!p && Number.isFinite(p.x) && Number.isFinite(p.y)
        && Math.hypot(p.x - SENSOR.x, p.y - SENSOR.y) <= SENSOR.r;

    // Fehler der Leinwand werden separat behandelt. Keine Änderungen an Uhr,
    // eingebetteten Webseiten, Konsole, Variablen oder anderen Kartenschichten.
    WA.onInit().then(async () => {
        const map = await WA.room.getTiledMap();
        const above = map.layers.find(l => l.type === "group" && l.name === "above");
        for (let n = 0; n <= LAST_FRAME; n++) {
            const shortName = layerName(n).split("/").pop();
            if (!above?.layers?.some(l => l.type === "tilelayer" && l.name === shortName)) {
                throw new Error("Animationsschicht fehlt: " + layerName(n) +
                    ". Bitte auch die reparierte TMJ-Datei hochladen.");
            }
        }

        let frame = 0;
        let lastNear = -Infinity;
        let own = await WA.player.getPosition();
        let remoteTracking = false;
        WA.player.onPlayerMove(p => { own = p; });

        // Startzustand auch bei erneutem Laden eindeutig setzen.
        WA.room.showLayer(layerName(0));
        for (let n = 1; n <= LAST_FRAME; n++) WA.room.hideLayer(layerName(n));

        // Eigener Avatar funktioniert auch ohne Mehrspieler-Tracking.
        if (WA.players && typeof WA.players.configureTracking === "function") {
            Promise.resolve().then(() =>
                WA.players.configureTracking({ players: true, movement: true })
            ).then(() => { remoteTracking = true; }).catch(err => {
                console.warn("Terra-Leinwand: Mitspieler-Tracking nicht verfügbar.", err);
            });
        }

        function showFrame(next) {
            WA.room.showLayer(layerName(next));
            WA.room.hideLayer(layerName(frame));
            frame = next;
        }

        console.info("Terra-Leinwand: bereit. 21 Animationsschichten gefunden.");
        const timer = setInterval(() => {
            try {
                let near = nearSensor(own);
                if (!near && remoteTracking) {
                    try {
                        for (const player of WA.players.list()) {
                            if (nearSensor(player.position)) { near = true; break; }
                        }
                    } catch (err) {
                        remoteTracking = false;
                        console.warn("Terra-Leinwand: Nur eigener Avatar wird verfolgt.", err);
                    }
                }
                const now = Date.now();
                if (near) lastNear = now;
                const target = now - lastNear < HOLD_MS ? LAST_FRAME : 0;
                if (frame !== target) showFrame(frame + Math.sign(target - frame));
            } catch (err) {
                clearInterval(timer);
                console.error("Terra-Leinwand: Animationsfehler.", err);
            }
        }, STEP_MS);
    }).catch(err => console.error("Terra-Leinwand: Initialisierung fehlgeschlagen.", err));
})();
