
// INTERACTIVE BUILDING ELECTRICAL SYSTEM

const systems = {

    utility: {
        title: "Utility Power Supply",
        image: "assets/cinemacity/7980.jpg",
        description:
            "The utility supply provides electrical energy to the building. Incoming power is distributed through electrical switchgear and may require voltage transformation depending on the supply arrangement.",
        concepts:
            "Power generation, transmission, distribution and transformers."
    },

    solar: {
        title: "Photovoltaic Energy",
        image: "assets/cinemacity/7974.jpg",
        description:
            "Photovoltaic panels convert sunlight into DC electricity. Inverters convert this electricity into AC power for use within the building.",
        concepts:
            "Solar irradiance, MPPT, string configuration, inverter selection and renewable energy."
    },

    generator: {
        title: "Standby Generator",
        image: "assets/cinemacity/7996.jpg",
        description:
            "A standby generator provides an alternative electrical supply when normal power is unavailable. Appropriate switching equipment is required to transfer loads safely between sources.",
        concepts:
            "Standby power, load assessment, transfer systems and electrical continuity."
    },

    distribution: {
        title: "Main Distribution Board",
        image: "assets/cinemacity/7963.jpg",
        description:
            "The distribution board routes electrical power to different building loads. Protective devices help isolate faults and protect cables and connected equipment.",
        concepts:
            "Cable sizing, circuit breakers, electrical protection and voltage drop."
    },

    hvac: {
        title: "HVAC and Mechanical Systems",
        image: "assets/cinemacity/8064.jpg",
        description:
            "Heating, ventilation and air conditioning systems maintain indoor air quality and thermal comfort. Their operation can be adjusted according to occupancy and environmental conditions.",
        concepts:
            "Motor control, variable frequency drives, sensors and energy efficiency."
    },

    lighting: {
        title: "Lighting Systems",
        image: "assets/cinemacity/8032.jpg",
        description:
            "Lighting systems provide appropriate illumination for different spaces while balancing visibility, safety, visual comfort and electricity consumption.",
        concepts:
            "Illumination levels, glare, uniformity, fixture selection and lighting controls."
    },

    ups: {
        title: "Uninterruptible Power Supply",
        image: "assets/cinemacity/8016.jpg",
        description:
            "A UPS uses stored energy to maintain electrical supply to connected sensitive loads during interruptions. Its available backup duration depends on the load and battery capacity.",
        concepts:
            "Battery storage, UPS operation, backup duration and critical loads."
    },
    firegas: {
        title: "Fire and Gas Systems",
        image: "assets/cinemacity/8019.jpg",
        description:
            "Fire and gas systems help detect hazardous conditions and protect occupants, equipment and building spaces. These systems may include smoke or heat detectors, alarm devices and clean-agent fire suppression equipment.",
        concepts:
            "Life safety, fire detection, suppression systems, alarm interfaces and building protection."
    },

    bms: {
        title: "Building Management System",
        image: "assets/cinemacity/8082.jpg",
        description:
            "A building management system collects information from connected field instruments and equipment. It supports centralized monitoring, control, alarm management and maintenance planning.",
        concepts:
            "Sensors, controllers, actuators, feedback, communication protocols and energy metering."
    }

};

const systemButtons = document.querySelectorAll(".system-node");

function selectSystem(systemName) {

    const system = systems[systemName];

    if (!system) return;

    document.getElementById("system-title").textContent =
        system.title;

    document.getElementById("system-description").textContent =
        system.description;

    document.getElementById("system-concepts").textContent =
        system.concepts;

    const image = document.getElementById("system-image");

    image.src = system.image;
    image.alt = "Related site-visit photograph: " + system.title;

    systemButtons.forEach(button => {

        const selected = button.dataset.system === systemName;

        button.classList.toggle("selected", selected);

        button.setAttribute("aria-pressed", String(selected));

    });

}

systemButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectSystem(button.dataset.system);

    });

});

selectSystem("distribution");


// MOTOR CONTROL SIMULATION

let motorRunning = false;
let motorOverloaded = false;

const startButton = document.getElementById("start-motor");
const stopButton = document.getElementById("stop-motor");
const tripButton = document.getElementById("trip-motor");
const resetButton = document.getElementById("reset-motor");

function updateMotor() {

    document.getElementById("running-light")
        .classList.toggle("active", motorRunning);

    document.getElementById("stopped-light")
        .classList.toggle("active", !motorRunning);

    document.getElementById("fault-light")
        .classList.toggle("active", motorOverloaded);

    document.getElementById("motor-rotor")
        .classList.toggle("running", motorRunning);

    document.getElementById("coil-status").textContent =
        motorRunning ? "Energized" : "De-energized";

    document.getElementById("contact-status").textContent =
        motorRunning ? "Closed" : "Open";

    document.getElementById("overload-status").textContent =
        motorOverloaded ? "Tripped" : "Normal";

    startButton.disabled = motorRunning || motorOverloaded;
    tripButton.disabled = !motorRunning;
    resetButton.disabled = !motorOverloaded;

    const status = document.getElementById("motor-status");

    const description =
        document.getElementById("motor-description");

    if (motorOverloaded) {

        status.textContent = "Overload detected";

        description.textContent =
            "The overload relay has interrupted the control circuit. " +
            "The contactor coil is de-energized, the main contacts " +
            "have opened and the motor has stopped. " +
            "Reset the protection before restarting.";

        status.style.color = "#b73535";

    } else if (motorRunning) {

        status.textContent = "Motor running";

        description.textContent =
            "The START button energizes the contactor coil. " +
            "The main contacts close and an auxiliary holding contact " +
            "maintains the control circuit after START is released.";

        status.style.color = "#287a49";

    } else {

        status.textContent = "Motor stopped";

        description.textContent =
            "The contactor coil is de-energized. " +
            "The main contacts are open, preventing electrical " +
            "power from reaching the motor.";

        status.style.color = "#43222e";

    }

}

startButton.addEventListener("click", () => {

    if (!motorOverloaded) {
        motorRunning = true;
    }

    updateMotor();

});

stopButton.addEventListener("click", () => {

    motorRunning = false;

    updateMotor();

});

tripButton.addEventListener("click", () => {

    if (motorRunning) {

        motorOverloaded = true;
        motorRunning = false;

    }

    updateMotor();

});

resetButton.addEventListener("click", () => {

    motorOverloaded = false;
    motorRunning = false;

    updateMotor();

});

updateMotor();


// CALCULATOR UTILITIES

function getNumber(id) {

    const input = document.getElementById(id);
    let value = Number(input.value);

    if (!Number.isFinite(value)) {
        value = 0;
    }

    if (input.min !== "") {
        value = Math.max(Number(input.min), value);
    }

    if (input.max !== "") {
        value = Math.min(Number(input.max), value);
    }

    return Math.max(0, value);

}

function displayNumber(id, number, decimals = 2) {

    document.getElementById(id).textContent =
        number.toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });

}


// PHOTOVOLTAIC CALCULATOR

function calculateSolar() {

    const panelCount = Math.floor(getNumber("panel-count"));

    const panelPower = getNumber("panel-power");

    const sunHours = getNumber("sun-hours");

    const performance = getNumber("solar-efficiency") / 100;

    const capacity = panelCount * panelPower / 1000;

    const dailyEnergy = capacity * sunHours * performance;

    const annualEnergy = dailyEnergy * 365;

    document.getElementById("solar-efficiency-value")
        .textContent = Math.round(performance * 100) + "%";

    displayNumber("solar-capacity", capacity);

    displayNumber("solar-daily", dailyEnergy);

    displayNumber("solar-annual", annualEnergy, 0);

}

[
    "panel-count",
    "panel-power",
    "sun-hours",
    "solar-efficiency"
].forEach(id => {

    document.getElementById(id)
        .addEventListener("input", calculateSolar);

});

calculateSolar();


// BATTERY BACKUP CALCULATOR

function calculateBattery() {

    const load = getNumber("battery-load");

    const hours = getNumber("backup-hours");

    const voltage = getNumber("battery-voltage");

    const efficiency =
        getNumber("battery-efficiency") / 100;

    const dod =
        getNumber("battery-dod") / 100;

    const loadEnergy = load * hours;

    const batteryEnergy = loadEnergy / (efficiency * dod);

    const batteryAh = batteryEnergy * 1000 / voltage;

    document.getElementById("battery-efficiency-value")
        .textContent = Math.round(efficiency * 100) + "%";

    document.getElementById("battery-dod-value")
        .textContent = Math.round(dod * 100) + "%";

    displayNumber("load-energy", loadEnergy);

    displayNumber("battery-energy", batteryEnergy);

    displayNumber("battery-ah", batteryAh);

}

[
    "battery-load",
    "backup-hours",
    "battery-efficiency",
    "battery-dod"
].forEach(id => {

    document.getElementById(id)
        .addEventListener("input", calculateBattery);

});

document.getElementById("battery-voltage")
    .addEventListener("change", calculateBattery);

calculateBattery();
