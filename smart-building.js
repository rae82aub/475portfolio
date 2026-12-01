
(() => {

    const systems = [

        {
            id: "solar",
            name: "Photovoltaic Systems",
            level: "Rooftop",
            image: "assets/cinemacity/7974.jpg",

            description:
                "Photovoltaic modules convert sunlight into DC electricity. Inverters convert this electricity into AC power suitable for the building's electrical network.",

            importance:
                "Solar generation can reduce electricity purchased from the utility or other sources during periods of available sunlight.",

            concepts: [
                "MPPT",
                "Solar irradiance",
                "PV strings",
                "Inverter selection"
            ]
        },

        {
            id: "hvac",
            name: "HVAC and Ventilation",
            level: "Occupied floor",
            image: "assets/cinemacity/8064.jpg",

            description:
                "Heating, ventilation and air conditioning systems regulate indoor temperature and air quality using fans, cooling equipment, ducts and control devices.",

            importance:
                "HVAC contributes significantly to building energy demand. Appropriate control strategies can improve efficiency while maintaining occupant comfort.",

            concepts: [
                "VFDs",
                "Temperature sensors",
                "Feedback control",
                "Energy efficiency"
            ]
        },

        {
            id: "lighting",
            name: "Lighting Systems",
            level: "Occupied floor",
            image: "assets/cinemacity/8032.jpg",

            description:
                "Lighting systems provide illumination according to the function of each space. Fixtures and controls can be selected to satisfy visual and operational requirements.",

            importance:
                "Good lighting design balances visibility, uniformity, visual comfort, occupant safety and electrical consumption.",

            concepts: [
                "Illuminance",
                "Uniformity",
                "Glare",
                "Occupancy sensors"
            ]
        },

        {
            id: "bms",
            name: "Building Management System",
            level: "Control floor",
            image: "assets/cinemacity/8082.jpg",

            description:
                "A BMS connects field instruments, controllers, communication networks and operator interfaces to monitor and supervise building services.",

            importance:
                "Centralized monitoring helps operators detect abnormal conditions, optimize equipment schedules and manage energy consumption.",

            concepts: [
                "BACnet",
                "Modbus",
                "HMI",
                "Controllers",
                "I/O modules"
            ],

            link: "#bms",
            linkText: "Launch the interactive BMS dashboard"
        },

        {
            id: "fire",
            name: "Fire and Gas Protection",
            level: "Control floor",
            image: "assets/cinemacity/8019.jpg",

            description:
                "Dedicated life-safety systems use detection devices, alarm interfaces and appropriate suppression equipment to identify and respond to hazardous conditions.",

            importance:
                "Protecting occupants and equipment is a fundamental building design requirement. Life-safety functions must follow the approved fire protection strategy.",

            concepts: [
                "Smoke detection",
                "Gas detection",
                "Fire suppression",
                "Alarm monitoring"
            ]
        },

        {
            id: "mdb",
            name: "Electrical Distribution",
            level: "Electrical floor",
            image: "assets/cinemacity/7963.jpg",

            description:
                "Electrical distribution boards route power to different circuits and building loads. Protective devices disconnect faulty circuits under abnormal conditions.",

            importance:
                "Proper coordination between cables, circuit breakers and connected loads is essential for electrical safety and operational reliability.",

            concepts: [
                "Load assessment",
                "Circuit breakers",
                "Cable sizing",
                "Voltage drop"
            ]
        },

        {
            id: "ups",
            name: "UPS and Battery Storage",
            level: "Electrical floor",
            image: "assets/cinemacity/8016.jpg",

            description:
                "An uninterruptible power supply uses stored energy to maintain electricity supply to connected sensitive equipment when normal power is interrupted.",

            importance:
                "UPS systems can bridge short supply interruptions while standby generators start or normal power becomes available.",

            concepts: [
                "Battery capacity",
                "UPS autonomy",
                "Depth of discharge",
                "Critical loads"
            ],

            link: "#battery",
            linkText: "Explore the battery backup calculator"
        },

        {
            id: "generator",
            name: "Standby Generator",
            level: "Basement",
            image: "assets/cinemacity/7996.jpg",

            description:
                "A standby generator provides an alternative electrical supply. Appropriate transfer equipment connects designated loads when normal power becomes unavailable.",

            importance:
                "Standby generation improves continuity of operation during extended supply interruptions.",

            concepts: [
                "Standby supply",
                "Transfer switching",
                "Generator sizing",
                "Electrical continuity"
            ],

            link: "#bms",
            linkText: "Simulate a utility power failure"
        },

        {
            id: "pump",
            name: "Water Pump Systems",
            level: "Basement",

            description:
                "Electric motors drive water pumps to distribute water throughout a building. Level switches, pressure sensors and controllers can automate pump operation.",

            importance:
                "Proper pump control supports reliable water distribution and helps prevent unnecessary operation or unsafe equipment conditions.",

            concepts: [
                "Motor control",
                "Level switches",
                "Contactors",
                "Overload relays"
            ],

            link: "#motor",
            linkText: "Explore the motor control simulation"
        }

    ];

    let activeIndex = 0;

    const $ = id => document.getElementById(id);


    /* GENERATE ARCHITECTURAL FLOORS */

    function drawFloors() {

        let markup = "";

        for (let floor = 0; floor < 4; floor++) {

            const y = 125 + floor * 100;

            markup += `

                <g>

                    <polygon
                        points="375,${y}
                                480,${y - 60}
                                480,${y + 32}
                                375,${y + 92}"
                        fill="#c8b9b1"
                        stroke="#a18e88"/>

                    <rect
                        x="60" y="${y}"
                        width="315" height="92"
                        fill="url(#sb-wall)"
                        stroke="#b09c95"/>

                    <path
                        d="M220 ${y}
                           V${y + 92}"
                        stroke="#beada7"
                        stroke-width="4"/>

                    <polygon
                        points="60,${y + 92}
                                375,${y + 92}
                                480,${y + 32}
                                480,${y + 40}
                                375,${y + 100}
                                60,${y + 100}"
                        fill="#88767e"/>

                    <path
                        d="M70 ${y + 8} H365"
                        stroke="#dec7aa"
                        stroke-width="3"/>

                </g>
            `;
        }

        $("sb-floors").innerHTML = markup;

    }


    /* GENERATE ROOFTOP SOLAR PANELS */

    function drawSolarPanels() {

        let markup = "";

        for (let i = 0; i < 5; i++) {

            markup += `

                <g transform="translate(${120 + i * 52} 78)">

                    <polygon class="sb-equipment"
                        points="0,0 45,0 23,32 -22,32"
                        fill="#50627c"
                        stroke="#8798af"/>

                    <path
                        d="M11 0 L-11 32
                           M22 0 L0 32
                           M33 0 L11 32
                           M-11 16 H34"
                        fill="none"
                        stroke="#b7c4d6"
                        stroke-width=".8"/>

                </g>
            `;
        }

        $("sb-solar-panels").innerHTML = markup;

    }


    /* GENERATE FIRE SUPPRESSION CYLINDERS */

    function drawFireCylinders() {

        let markup = "";

        for (let i = 0; i < 3; i++) {

            markup += `

                <g transform="translate(${254 + i * 29} 249)">

                    <rect class="sb-equipment"
                        width="22" height="45"
                        rx="8"
                        fill="#ba6468"
                        stroke="#8d4248"/>

                    <path d="M11 -8 V0"
                        stroke="#6b6164"
                        stroke-width="4"/>

                    <rect x="4" y="15"
                        width="14" height="10"
                        fill="#e6d5ca"/>

                </g>
            `;
        }

        $("sb-fire-cylinders").innerHTML = markup;

    }


    /* GENERATE ELECTRICAL PANELS */

    function drawElectricalPanels() {

        let markup = "";

        for (let i = 0; i < 4; i++) {

            markup += `

                <g transform="translate(${80 + i * 32} 337)">

                    <rect class="sb-equipment"
                        width="29" height="65"
                        rx="2"
                        fill="#a9b0b5"
                        stroke="#788087"/>

                    <rect x="7" y="9"
                        width="15" height="12"
                        fill="#45535c"/>

                    <circle cx="14.5" cy="28" r="2.5"
                        fill="#559c73"/>

                    <path
                        d="M7 47 H22 M7 52 H22"
                        stroke="#798187"/>

                </g>
            `;
        }

        $("sb-electrical-panels").innerHTML = markup;

    }


    /* GENERATE BATTERY RACK */

    function drawBatteryRack() {

        let markup = "";

        for (let row = 0; row < 3; row++) {

            for (let col = 0; col < 3; col++) {

                markup += `

                    <g transform="translate(
                        ${254 + col * 28}
                        ${341 + row * 20}
                    )">

                        <rect class="sb-equipment"
                            width="25" height="16"
                            rx="2"
                            fill="#565e68"
                            stroke="#8b949d"/>

                        <rect x="5" y="4"
                            width="15" height="5"
                            rx="1" fill="#b9bec1"/>

                    </g>
                `;
            }
        }

        $("sb-battery-rack").innerHTML = markup;

    }


    /* GENERATE COMPONENT TOOLBAR */

    function createToolbar() {

        const toolbar = $("sb-toolbar");

        systems.forEach((system, index) => {

            const button = document.createElement("button");

            button.className = "sb-system-button";

            button.type = "button";

            button.dataset.zone = system.id;

            const number =
                String(index + 1).padStart(2, "0");

            button.innerHTML = `
                <span class="sb-button-number">
                    ${number}
                </span>

                <span class="sb-button-name">
                    ${system.name}
                </span>
            `;

            button.addEventListener("click", () => {
                selectSystem(index);
            });

            toolbar.appendChild(button);

        });

    }


    /* DISPLAY SELECTED SYSTEM */

    function selectSystem(index) {

        activeIndex =
            (index + systems.length) % systems.length;

        const system = systems[activeIndex];

        const number =
            String(activeIndex + 1).padStart(2, "0");

        $("sb-system-number").textContent =
            `SYSTEM ${number} / ${system.level}`;

        $("sb-system-title").textContent =
            system.name;

        $("sb-system-description").textContent =
            system.description;

        $("sb-system-importance").textContent =
            system.importance;

        $("sb-progress").textContent =
            `${number} / 09`;


        // Display the original site-visit photograph
        // when an appropriate image is available.

        const image = $("sb-system-image");

        image.hidden = !system.image;

        $("sb-image-caption").hidden = !system.image;

        if (system.image) {

            image.src = system.image;

            image.alt =
                "Related site-visit equipment: " +
                system.name;

        }


        // Display course concepts.

        const concepts = $("sb-concepts");

        concepts.replaceChildren();

        system.concepts.forEach(concept => {

            const tag = document.createElement("span");

            tag.textContent = concept;

            concepts.appendChild(tag);

        });


        // Link to a related case study or simulation.

        const link = $("sb-explore-link");

        link.href = system.link || "cinemacity.html";

        link.textContent =
            (system.linkText ||
                "Explore the real-world case study") + " →";


        // Highlight the selected building zone.

        document.querySelectorAll(
            ".sb-zone, .sb-system-button"
        ).forEach(element => {

            const selected =
                element.dataset.zone === system.id;

            element.classList.toggle(
                "active", selected
            );

            element.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });

    }


    /* INITIALIZE THE EXPLORER */

    function initialize() {

        drawFloors();

        drawSolarPanels();

        drawFireCylinders();

        drawElectricalPanels();

        drawBatteryRack();

        createToolbar();


        document.querySelectorAll(".sb-zone")
            .forEach(zone => {

                const activate = () => {

                    const index = systems.findIndex(
                        system => system.id === zone.dataset.zone
                    );

                    if (index !== -1) {
                        selectSystem(index);
                    }

                };

                zone.addEventListener("click", activate);

                zone.addEventListener("keydown", event => {

                    if (event.key === "Enter" ||
                        event.key === " ") {

                        event.preventDefault();

                        activate();

                    }

                });

            });


        $("sb-previous").addEventListener("click", () => {

            selectSystem(activeIndex - 1);

        });


        $("sb-next").addEventListener("click", () => {

            selectSystem(activeIndex + 1);

        });


        $("sb-system-image").addEventListener("error", () => {

            $("sb-system-image").hidden = true;

            $("sb-image-caption").hidden = true;

        });


        selectSystem(0);

    }


    /* LOAD THE HTML COMPONENT */

    async function loadSmartBuilding() {

        const container = $("smart-building-container");

        if (!container) return;

        try {

            const response =
                await fetch("smart-building.html");

            if (!response.ok) {
                throw new Error("Unable to load building model");
            }

            container.innerHTML = await response.text();

            initialize();

        } catch (error) {

            container.textContent =
                "The building explorer could not be loaded. " +
                "Please open this website using a local server.";

            console.error(error);

        }

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            loadSmartBuilding
        );

    } else {

        loadSmartBuilding();

    }

})();
