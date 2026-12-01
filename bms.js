
/* ==========================================
   BUILDING MANAGEMENT SYSTEM SIMULATION
   ========================================== */

(() => {

    const dashboard = document.querySelector(".bms-dashboard");

    if (!dashboard) return;

    const $ = id => document.getElementById(id);

    const defaults = {
        hvac: true,
        lighting: true,
        ventilation: true,
        setpoint: 23,
        temperature: 24,
        battery: 96,
        mode: "day",
        generator: false,
        transferPending: false,
        alarm: "none"
    };

    let state = { ...defaults };

    let transferTimer = null;

    let history = [];

    const referenceDemand = 65.1;


    /* ======================================
       UTILITY FUNCTIONS
       ====================================== */

    function setText(id, value) {
        $(id).textContent = value;
    }

    function formatPower(value) {
        return value.toFixed(1) + " kW";
    }

    function getTime() {

        return new Date().toLocaleTimeString("en-GB", {
            hour12: false
        });

    }

    function addEvent(message, type = "info") {

        const log = $("bms-event-log");

        const event = document.createElement("div");

        event.className = "bms-event " + type;

        const time = document.createElement("span");

        time.className = "bms-event-time";
        time.textContent = getTime();

        const level = document.createElement("span");

        level.className = "bms-event-type";

        level.textContent =
            type === "danger" ? "ALARM" :
            type === "warning" ? "WARNING" :
            "INFO";

        const text = document.createElement("span");

        text.textContent = message;

        event.append(time, level, text);

        log.prepend(event);

        while (log.children.length > 40) {
            log.lastElementChild.remove();
        }

    }


    /* ======================================
       ELECTRICAL LOAD MODEL
       ====================================== */

    function calculateLoads() {

        const utilityAvailable = state.mode !== "outage";

        const mainSupply =
            utilityAvailable || state.generator;

        const criticalSupply =
            mainSupply || state.battery > 0;

        const baseLoad = mainSupply ? 7.5 : 0;

        const criticalLoad = criticalSupply ? 5 : 0;

        const hvacLoad =
            mainSupply && state.hvac
                ? Math.max(0, 32 - state.setpoint) * 3.8
                : 0;

        const lightingLoad =
            mainSupply && state.lighting ? 12.4 : 0;

        const ventilationLoad =
            mainSupply && state.ventilation ? 6 : 0;

        const demand =
            baseLoad +
            criticalLoad +
            hvacLoad +
            lightingLoad +
            ventilationLoad;

        const potentialSolar =
            utilityAvailable && state.mode !== "night"
                ? 24.6
                : 0;

        // Simplified model assumes no solar export.
        const solar = Math.min(potentialSolar, demand);

        const gridPower =
            utilityAvailable
                ? Math.max(0, demand - solar)
                : 0;

        const generatorPower =
            !utilityAvailable && state.generator
                ? demand
                : 0;

        return {
            demand,
            solar,
            gridPower,
            generatorPower,
            utilityAvailable,
            mainSupply,
            criticalSupply,
            solarShare: demand > 0
                ? solar / demand * 100
                : 0
        };

    }


    /* ======================================
       ELECTRICAL DISTRIBUTION DIAGRAM
       ====================================== */

    function setNode(name, online) {

        $("bms-node-" + name)
            .classList.toggle("online", online);

    }

    function setLine(name, energized) {

        $("bms-line-" + name)
            .classList.toggle("energized", energized);

    }

    function updateDiagram(loads) {

        setNode("utility", loads.utilityAvailable);

        setNode("solar", loads.solar > 0);

        setNode("generator", state.generator);

        setNode("mdb", loads.mainSupply);

        setNode("hvac", state.hvac && loads.mainSupply);

        setNode("lighting",
            state.lighting && loads.mainSupply);

        setNode("ups", loads.criticalSupply);


        setLine("utility", loads.utilityAvailable);

        setLine("solar", loads.solar > 0);

        setLine("generator", state.generator);

        setLine("hvac",
            state.hvac && loads.mainSupply);

        setLine("lighting",
            state.lighting && loads.mainSupply);

        setLine("ups", loads.mainSupply);


        $("bms-node-generator").classList.toggle(
            "warning",
            state.transferPending
        );

        setText("bms-svg-utility",
            loads.utilityAvailable ? "ONLINE" : "UNAVAILABLE");

        setText("bms-svg-solar",
            loads.solar > 0
                ? formatPower(loads.solar)
                : "INACTIVE");

        setText("bms-svg-generator",
            state.transferPending
                ? "STARTING"
                : state.generator
                    ? "ONLINE"
                    : "STANDBY");

        setText("bms-svg-mdb",
            loads.mainSupply ? "ENERGIZED" : "NO SUPPLY");

        setText("bms-svg-hvac",
            state.hvac && loads.mainSupply
                ? "RUNNING" : "STOPPED");

        setText("bms-svg-lighting",
            state.lighting && loads.mainSupply
                ? "ENABLED" : "DISABLED");

        setText("bms-svg-ups",
            !loads.criticalSupply
                ? "SUPPLY LOST"
                : loads.mainSupply
                    ? "SUPPLY AVAILABLE"
                    : "BATTERY MODE");

    }


    /* ======================================
       LIVE ENERGY TREND
       ====================================== */

    function drawChart() {

        if (!history.length) return;

        const maxPoints = 30;

        const points = history.map((value, index) => {

            const x = 40 +
                index / (maxPoints - 1) * 350;

            const y = 180 -
                Math.min(100, Math.max(0, value)) / 100 * 160;

            return [x, y];

        });

        const line = points
            .map(point => point.join(","))
            .join(" ");

        $("bms-chart-line")
            .setAttribute("points", line);

        const first = points[0];

        const last = points[points.length - 1];

        const area =
            "M " + first[0] + " 180 " +
            points.map(point =>
                "L " + point[0] + " " + point[1]
            ).join(" ") +
            " L " + last[0] + " 180 Z";

        $("bms-chart-area")
            .setAttribute("d", area);

        $("bms-chart-point")
            .setAttribute("cx", last[0]);

        $("bms-chart-point")
            .setAttribute("cy", last[1]);

    }

    function sampleDemand() {

        const loads = calculateLoads();

        history.push(loads.demand);

        if (history.length > 30) {
            history.shift();
        }

        drawChart();

    }


    /* ======================================
       UPDATE EQUIPMENT AND READINGS
       ====================================== */

    function updateToggle(id, enabled) {

        const button = $(id);

        button.classList.toggle("active", enabled);

        button.setAttribute(
            "aria-pressed",
            String(enabled)
        );

    }

    function updateDashboard() {

        const loads = calculateLoads();

        setText("bms-demand", loads.demand.toFixed(1));

        setText("bms-solar", loads.solar.toFixed(1));

        setText("bms-room-temp",
            state.temperature.toFixed(1));

        setText("bms-battery",
            state.battery.toFixed(1));

        setText("bms-temp-value",
            state.setpoint + "°C");

        setText("bms-setpoint-display",
            state.setpoint + "°C");

        $("bms-setpoint").value = state.setpoint;


        $("bms-demand-bar").style.width =
            Math.min(100, loads.demand) + "%";

        $("bms-solar-bar").style.width =
            loads.solar / 24.6 * 100 + "%";

        $("bms-battery-bar").style.width =
            state.battery + "%";


        setText("bms-battery-status",

            !loads.mainSupply
                ? state.battery > 0
                    ? "Discharging / Battery mode"
                    : "Battery depleted"
                : "Standby / Charging"

        );


        setText("bms-grid-power",
            formatPower(loads.gridPower));

        setText("bms-generator-power",
            formatPower(loads.generatorPower));

        setText("bms-solar-share",
            loads.solarShare.toFixed(1) + "%");


        const savings = loads.mainSupply
            ? Math.max(0, referenceDemand - loads.demand)
            : 0;

        setText("bms-savings", formatPower(savings));


        updateToggle("bms-hvac-toggle", state.hvac);

        updateToggle("bms-light-toggle", state.lighting);

        updateToggle("bms-vent-toggle", state.ventilation);


        setText("bms-hvac-status",
            state.hvac
                ? loads.mainSupply
                    ? "Cooling enabled"
                    : "Awaiting power supply"
                : "Cooling disabled");

        setText("bms-light-status",
            state.lighting
                ? loads.mainSupply
                    ? "Lighting enabled"
                    : "Awaiting power supply"
                : "Lighting disabled");

        setText("bms-vent-status",
            state.ventilation
                ? loads.mainSupply
                    ? "Ventilation enabled"
                    : "Awaiting power supply"
                : "Ventilation disabled");

        setText("bms-critical-status",
            loads.criticalSupply ? "ONLINE" : "OFFLINE");

        $("bms-critical-status").classList.toggle(
            "alarm",
            !loads.criticalSupply
        );


        const status = $("bms-status");

        status.classList.remove("warning", "danger");

        if (state.alarm !== "none") {

            status.classList.add("danger");

            setText("bms-status-text",
                "Life-safety alarm");

        } else if (!loads.criticalSupply) {

            status.classList.add("danger");

            setText("bms-status-text",
                "Critical supply unavailable");

        } else if (state.transferPending) {

            status.classList.add("warning");

            setText("bms-status-text",
                "Generator starting");

        } else if (state.generator) {

            status.classList.add("warning");

            setText("bms-status-text",
                "Standby supply active");

        } else {

            setText("bms-status-text",
                "System operational");

        }

        updateDiagram(loads);

    }


    /* ======================================
       EQUIPMENT TOGGLES
       ====================================== */

    function bindToggle(id, property, equipmentName) {

        $(id).addEventListener("click", () => {

            state[property] = !state[property];

            addEvent(
                equipmentName +
                (state[property]
                    ? " enabled."
                    : " disabled.")
            );

            updateDashboard();

            sampleDemand();

        });

    }

    bindToggle("bms-hvac-toggle",
        "hvac", "HVAC system");

    bindToggle("bms-light-toggle",
        "lighting", "General lighting");

    bindToggle("bms-vent-toggle",
        "ventilation", "Ventilation system");


    $("bms-setpoint").addEventListener("input", event => {

        state.setpoint = Number(event.target.value);

        updateDashboard();

    });

    $("bms-setpoint").addEventListener("change", () => {

        addEvent(
            "Temperature set-point changed to " +
            state.setpoint + "°C."
        );

        sampleDemand();

    });


    /* ======================================
       OPERATING SCENARIOS
       ====================================== */

    function setMode(mode) {

        clearTimeout(transferTimer);

        const wasOutage = state.mode === "outage";

        state.mode = mode;

        state.generator = false;

        state.transferPending = false;


        document.querySelectorAll(".bms-scenario")
            .forEach(button => {

                const selected =
                    button.dataset.bmsMode === mode;

                button.classList.toggle(
                    "selected", selected
                );

                button.setAttribute(
                    "aria-pressed", String(selected)
                );

            });


        if (wasOutage && mode !== "outage") {

            addEvent("Utility supply restored.");

            addEvent(
                "Simulated transfer to normal supply completed."
            );

        }


        if (mode === "day") {

            state.hvac = true;
            state.lighting = true;
            state.ventilation = true;
            state.setpoint = 23;

            setText("bms-scenario-message",
                "Daytime operation. Utility power and solar " +
                "generation supply the building."
            );

            addEvent("Daytime operating profile selected.");

        }


        if (mode === "night") {

            state.hvac = true;
            state.lighting = true;
            state.ventilation = true;
            state.setpoint = 24;

            setText("bms-scenario-message",
                "Nighttime operation. Photovoltaic production " +
                "is unavailable, so the utility supplies the demand."
            );

            addEvent("Nighttime operating profile selected.");

        }


        if (mode === "eco") {

            state.hvac = true;
            state.lighting = false;
            state.ventilation = true;
            state.setpoint = 26;

            setText("bms-scenario-message",
                "Energy-saving profile selected. The cooling " +
                "set-point is increased and nonessential general " +
                "lighting is disabled. Ventilation and critical " +
                "loads remain enabled."
            );

            addEvent("Energy-saving operating profile selected.");

            addEvent(
                "Cooling set-point increased to 26°C."
            );

        }


        if (mode === "outage") {

            state.transferPending = true;

            setText("bms-scenario-message",
                "Utility failure detected. General loads are " +
                "temporarily disconnected. The UPS supports critical " +
                "loads while the standby generator starts."
            );

            addEvent(
                "Utility power failure detected.",
                "warning"
            );

            addEvent(
                "UPS supplying critical loads from batteries."
            );

            addEvent(
                "Standby generator start requested.",
                "warning"
            );


            // Six seconds for demonstration only.
            // Not a verified real transfer time.

            transferTimer = setTimeout(() => {

                if (state.mode !== "outage") return;

                state.generator = true;

                state.transferPending = false;

                setText("bms-scenario-message",
                    "Standby generator available. The simulated " +
                    "transfer system has connected designated loads " +
                    "to standby power. The UPS returns to its normal " +
                    "supported operating state."
                );

                addEvent(
                    "Generator available. Simulated transfer completed."
                );

                addEvent(
                    "Designated building loads restored."
                );

                updateDashboard();

                sampleDemand();

            }, 6000);

        }

        updateDashboard();

        sampleDemand();

    }


    document.querySelectorAll(".bms-scenario")
        .forEach(button => {

            button.addEventListener("click", () => {

                setMode(button.dataset.bmsMode);

            });

        });


    /* ======================================
       FIRE AND GAS MONITORING
       ====================================== */

    function updateAlarmDisplay() {

        const fire = state.alarm === "fire";

        const gas = state.alarm === "gas";

        $("bms-smoke-detector")
            .classList.toggle("triggered", fire);

        $("bms-gas-detector")
            .classList.toggle("triggered", gas);

        setText("bms-smoke-status",
            fire ? "ALARM DETECTED" : "Normal");

        setText("bms-gas-status",
            gas ? "ALARM DETECTED" : "Normal");

        setText("bms-alarm-status",
            state.alarm === "none"
                ? "NORMAL"
                : "ALARM ACTIVE");

        $("bms-alarm-status")
            .classList.toggle(
                "alarm",
                state.alarm !== "none"
            );

        $("bms-alarm-message").hidden =
            state.alarm === "none";

        setText("bms-alarm-title",
            fire
                ? "Fire alarm notification"
                : "Gas alarm notification");

        updateDashboard();

    }


    $("bms-fire-test").addEventListener("click", () => {

        if (state.alarm !== "none") {

            addEvent(
                "Reset the active demonstration before starting another.",
                "warning"
            );

            return;

        }

        state.alarm = "fire";

        addEvent(
            "Simulated smoke detector alarm received.",
            "danger"
        );

        addEvent(
            "Life-safety notification displayed at BMS.",
            "warning"
        );

        updateAlarmDisplay();

    });


    $("bms-gas-test").addEventListener("click", () => {

        if (state.alarm !== "none") {

            addEvent(
                "Reset the active demonstration before starting another.",
                "warning"
            );

            return;

        }

        state.alarm = "gas";

        addEvent(
            "Simulated gas detector alarm received.",
            "danger"
        );

        addEvent(
            "Life-safety notification displayed at BMS.",
            "warning"
        );

        updateAlarmDisplay();

    });


    $("bms-alarm-reset").addEventListener("click", () => {

        state.alarm = "none";

        addEvent(
            "Simulated life-safety alarm cleared."
        );

        updateAlarmDisplay();

    });


    /* ======================================
       SIMULATED SENSOR FEEDBACK
       ====================================== */

    function simulateSensors() {

        const loads = calculateLoads();

        const ambientTemperature =
            state.mode === "night" ? 25 : 32;

        const targetTemperature =
            state.hvac && loads.mainSupply
                ? state.setpoint
                : ambientTemperature;

        // Accelerated educational temperature model.

        state.temperature +=
            (targetTemperature - state.temperature) * 0.08;


        // Illustrative battery charging/discharging.
        // Not a physical UPS runtime calculation.

        if (!loads.mainSupply && state.battery > 0) {

            state.battery =
                Math.max(0, state.battery - 0.2);

        } else if (loads.mainSupply) {

            state.battery =
                Math.min(100, state.battery + 0.03);

        }

        updateDashboard();

        sampleDemand();

    }


    /* ======================================
       RESET AND EVENT HISTORY
       ====================================== */

    $("bms-clear-log").addEventListener("click", () => {

        $("bms-event-log").replaceChildren();

        addEvent("Event history cleared.");

    });


    $("bms-reset").addEventListener("click", () => {

        clearTimeout(transferTimer);

        state = { ...defaults };

        $("bms-event-log").replaceChildren();

        setMode("day");

        updateAlarmDisplay();

        history = Array(30).fill(
            calculateLoads().demand
        );

        addEvent("Building simulation reset.");

        updateDashboard();

        drawChart();

    });


    /* ======================================
       INITIALIZATION
       ====================================== */

    history = Array(30).fill(
        calculateLoads().demand
    );

    setText("bms-clock", getTime());

    setMode("day");

    updateAlarmDisplay();

    addEvent("BMS monitoring interface initialized.");

    addEvent("All simulated systems operating normally.");

    drawChart();

    setInterval(() => {

        setText("bms-clock", getTime());

    }, 1000);

    setInterval(simulateSensors, 2000);

})();
