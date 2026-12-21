import * as fz from "../converters/fromZigbee";
import * as mullerLicht from "../devices/muller_licht";
import * as exposes from "../lib/exposes";
import * as m from "../lib/modernExtend";
import * as tuya from "../lib/tuya";
import type {DefinitionWithExtend, Fz} from "../lib/types";

const e = exposes.presets;

// The Paulmann 501.41 remote sends a command for when a color temperature
// button is released after having been long-pressed. It sends a 5-byte
// frame. The third byte being set to 0x47 seems to indicate that the
// button long-press is over. When the default parser tries to parse
// the 5-bytes frame, this results in:
//
//   Failed to parse frame: RangeError [ERR_OUT_OF_RANGE]: The value of "offset" is out of range. It must be >= 0 and <= 4. Received 5
//
// Add a custom command parser to work around this.
const fzLocal = {
    paulmann50141ColorTemperatureStopCommand: {
        cluster: "lightingColorCtrl",
        type: "raw",
        convert: (model, msg, publish, options, meta) => {
            if (msg.data.length === 5 && msg.data[2] === 0x47) {
                return {
                    action: "color_temperature_move_stop",
                };
            }
        },
    } satisfies Fz.Converter<"lightingColorCtrl", undefined, "raw">,
};

export const definitions: DefinitionWithExtend[] = [
    {
        fingerprint: [
            {modelID: "CCT Light", manufacturerName: "Paulmann lamp"}, // unnecessary is 503.94 - PR 4384
            {modelID: "CCT", manufacturerName: "Paulmann Licht GmbH", dateCode: "20190515"}, // unnecessary without additional data
            {modelID: "CCT", manufacturerName: "Paulmann Licht GmbH", priority: 0}, // generic match
            {modelID: "CCT light ", manufacturerName: "Paulmann Licht GmbH ", priority: 0}, // generic match
        ],
        zigbeeModel: ["CCT light", "CCT_light", "CCT light "], // these match way too broad
        model: "PLM_CCT_Light", // model was mostly wrong, not every CCT light is a 500.64
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home Light, Tuneable White 2700-6500K",
        extend: [m.identify(), m.light({colorTemp: {range: [153, 370]}})],
        whiteLabel: [
            {
                fingerprint: [
                    {
                        modelID: "CCT light ",
                        manufacturerName: "Paulmann Licht GmbH ",
                        softwareBuildID: "1218-0909",
                        dateCode: "20160301",
                        zclVersion: 2,
                        applicationVersion: 1,
                        stackVersion: 1,
                        hardwareVersion: 1,
                        priority: 2,
                    },
                ],
                model: "500.53/56", // indistinguishable
                vendor: "Paulmann",
                description: "Smart Home LED Tuneable White 2700-6500K", // according to catalog, lamps claim 2700-5000K (200-370 mireds)
            },
        ],
    },
    {
        fingerprint: [
            {
                // i think this should match broader or a bunch of lights have color temperature limited
                modelID: "CCT Light",
                manufacturerName: "Paulmann lamp",
                // dateCode: "20200710", diffent even for 503.91
                softwareBuildID: "00.00.01",
                hardwareVersion: 21,
                zclVersion: 2,
                applicationVersion: 1,
                stackVersion: 1,
                priority: 2,
            },
            {modelID: "CCT light bulb", priority: 0}, // matching very loose - from commit 2f4c0d7 for 50394
            {modelID: "CCT_light_bulb", priority: 0}, // matching very loose - from commit 2f4c0d7 for 50394
        ],
        model: "PLM_CCT_Light_2200-6500K", // icon was not displayed, maybe because of spaces in model
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home Light, Tuneable White 2200-6500K", // shortened description, as requested by customer
        extend: [m.identify(), m.light({colorTemp: {range: [153, 454]}})],
        /* whiteLabel is cosmetic
         ** the defined fingerprints identify the series and change the device's appearance
         ** this is not necessary for functionality
         */
        whiteLabel: [
            {
                fingerprint: [
                    {
                        modelID: "CCT Light",
                        manufacturerName: "Paulmann lamp",
                        dateCode: "20190916", // seen with 503.91
                        softwareBuildID: "00.00.01",
                        hardwareVersion: 21,
                        zclVersion: 2,
                        applicationVersion: 1,
                        stackVersion: 1,
                        priority: 3,
                    },
                    {
                        modelID: "CCT Light",
                        manufacturerName: "Paulmann lamp",
                        dateCode: "20200710", // seen with 503.91, 503.92, 503.94, 503.95
                        softwareBuildID: "00.00.01",
                        hardwareVersion: 21,
                        zclVersion: 2,
                        applicationVersion: 1,
                        stackVersion: 1,
                        priority: 3,
                    },
                ],
                model: "503.91/92/93/94/95/96",
                vendor: "Paulmann",
                description: "Filament LED, Tuneable White 2200-6500K",
            },
        ],
    },
    {
        fingerprint: [
            {
                modelID: "RGBW light ",
                manufacturerName: "Paulmann Licht GmbH ",
                softwareBuildID: "1218-0909",
                dateCode: "20160712",
                applicationVersion: 1,
                hardwareVersion: 1,
                priority: 2,
            }, // legacy lamp PR #14139
            {modelID: "RGBW light ", manufacturerName: "Paulmann Licht GmbH ", priority: 0}, // loose match catching as fallback
            {modelID: "RGBW light", priority: 0}, // loose match catching as fallback (is this better than zigbeeModel matching?)
            {modelID: "RGBW_light", priority: 0}, // loose match catching as fallback (is this better than zigbeeModel matching?)
            {modelID: "RGBW", manufacturerName: "Paulmann Licht GmbH", priority: 0}, // match is very broad, from model "948.47/29165"
        ],
        model: "PLM_RGBW_Light",
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home Light, RGBW",
        extend: [
            m.identify(),
            m.light({
                colorTemp: {range: [153, 370], startup: false},
                color: {modes: ["xy", "hs"], enhancedHue: true, applyRedFix: true},
                powerOnBehavior: false,
                turnsOffAtBrightness1: true,
            }),
        ],
        whiteLabel: [
            {
                fingerprint: [
                    {
                        modelID: "RGBW light ",
                        manufacturerName: "Paulmann Licht GmbH ",
                        softwareBuildID: "1218-0909",
                        dateCode: "Jan 24 2019",
                        zclVersion: 2,
                        applicationVersion: 6,
                        stackVersion: 1,
                        hardwareVersion: 1,
                        priority: 2,
                    },
                ],
                model: "500.54",
                vendor: "Paulmann",
                description: "Smart Home LED E27 7.5W 650lm RGBW 2700K",
            },
            {
                fingerprint: [{modelID: "RGBW", manufacturerName: "Paulmann Licht GmbH"}],
                model: "948.47/29165",
                vendor: "Paulmann",
                description: "RGBW light",
            },
        ],
    },
    {
        fingerprint: [
            {modelID: "Dimmable light", priority: 0}, // was at 50044/50045
            {manufacturerName: "Paulmann Licht GmbH", modelID: "Dimmable", priority: 0}, // was at 93999
        ],
        model: "PLM_Dimmable_Light",
        vendor: "Paulmann",
        description: "Zigbee Dimmer, Switch/Dimm Controller or Dimmable Light, ",
        extend: [m.light()],
    },
    {
        fingerprint: [{modelID: "CCT-I", manufacturerName: "Paulmann Licht GmbH"}],
        model: "CCT-I",
        vendor: "Paulmann",
        description: "Tunable white light controller with integrated motion sensor (tested with Skyla 948.64)",
        extend: [m.light({colorTemp: {range: [153, 370]}})],
    },
    {
        zigbeeModel: ["500.43", "Switch Controller"], // 500.43 is cephei Switch Controller
        model: "500.43", // removed duplicate model 50043
        vendor: "Paulmann",
        description: "Smart Home Cephei Switch Controller",
        extend: [m.onOff({powerOnBehavior: false})],
    },
    {
        zigbeeModel: ["500.44"], // 500.44 is cephei Switch/Dimm Controller
        model: "500.44",
        vendor: "Paulmann",
        description: "Smart Home Cephei Switch/Dimm Controller",
        extend: [m.light()], // {color: {applyRedFix: true}} is unnecessary for Switch/Dimm Controller
    },
    {
        fingerprint: [{modelID: "500.45", priority: 0}],
        model: "500.45",
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home MaxLED Switch/Dimm Controller max. 144W 24V",
        extend: [m.light()],
        whiteLabel: [
            {
                // priority:-2 because it is indistinguishable and should not match
                fingerprint: [{modelID: "798.15", priority: -2}], // dummy modelID: "500.45"
                model: "798.15",
                vendor: "Paulmann",
                description: "Pendulum Light Aptare",
            },
        ],
    },
    {
        fingerprint: [
            {modelID: "500.46", priority: 0}, // manufacturerName: "Paulmann Licht", softwareBuildID: "1400-0001", dateCode: "20190515", applicationVersion:15,hardwareVersion:1,stackVersion:1,zclVersion:3,
            {modelID: "CCT", manufacturerName: "Paulmann Licht GmbH", dateCode: "20190515", priority: 1}, // is it a 500.46
        ],
        //zigbeeModel: ["500.46"],
        model: "500.46",
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home MaxLED Tuneable White Controller max. 144W 24V",
        extend: [m.light({colorTemp: {range: [153, 370]}})],
        whiteLabel: [
            {
                // priority:-2 because it is indistinguishable and should not match
                fingerprint: [{modelID: "500.64", priority: -2}], // dummy modelID: "500.46"
                model: "500.64",
                vendor: "Paulmann",
                description: "Down Lights Tuneable White 2700-6500K 3x3.5W 3x180lm",
            },
        ],
    },
    {
        fingerprint: [
            {modelID: "500.47", priority: 1},
            {
                modelID: "RGBW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "1400-0001",
                dateCode: "20190515",
                applicationVersion: 19,
                hardwareVersion: 16,
                stackVersion: 1,
                zclVersion: 3,
                priority: 3,
            }, // older 500.45 with nxp chip
            {
                modelID: "RGBW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "P4X100",
                applicationVersion: 0,
                hardwareVersion: 147,
                stackVersion: 2,
                zclVersion: 3,
                priority: 3,
            }, // newer 500.45 with Telink chip
        ],
        model: "500.47",
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home MaxLED RGBW Controller max. 144W 24V",
        extend: [m.light({colorTemp: {range: [153, 370]}, color: {modes: ["xy", "hs"], enhancedHue: true, applyRedFix: true}})],
        whiteLabel: [
            {
                // priority:-2 because it is indistinguishable and should not match
                fingerprint: [{modelID: "500.65", priority: -2}], // dummy modelID: "500.47"
                model: "500.65",
                vendor: "Paulmann",
                description: "Down Lights RGBW 2700K 3x6.5W 3x470lm",
            },
        ],
    },
    {
        fingerprint: [{modelID: "500.48", priority: 1}],
        //zigbeeModel: ["500.48"],
        model: "500.48",
        version: "0.0.1", // version to ensure Zigbee2MQTT configures again
        vendor: "Paulmann",
        description: "Smart Home Zigbee YourLED dim/switch controller max. 60 W 12V",
        extend: [m.light()],
    },
    {
        fingerprint: [
            {modelID: "500.49", priority: 1},
            //{modelID: "RGBW light", priority: 0}, // needs more attributes for fingerprinting
            //{modelID: "RGBW_light", priority: 0}, // needs more attributes for fingerprinting
        ],
        model: "500.49",
        vendor: "Paulmann",
        description: "Smart Home Zigbee YourLED RGB Controller max. 60W 12V",
        extend: [m.light({colorTemp: {range: [153, 370]}, color: {modes: ["xy", "hs"], applyRedFix: true}})],
    },
    {
        zigbeeModel: ["94842"],
        model: "94842",
        vendor: "Paulmann",
        description: "Outdoor lighting Zigbee motion detector",
        extend: [m.light({colorTemp: {range: [153, 370]}})],
    },
    {
        zigbeeModel: ["501.37"],
        model: "501.37",
        vendor: "Paulmann",
        description: "Smart switch 4 buttons white",
        fromZigbee: [fz.command_on, fz.command_off, fz.battery, fz.command_move, fz.command_stop],
        toZigbee: [],
        exposes: [
            e.battery(),
            e.action([
                "on_1",
                "off_1",
                "on_2",
                "off_2",
                "brightness_move_up_1",
                "brightness_move_down_1",
                "brightness_move_stop_1",
                "brightness_move_up_2",
                "brightness_move_down_2",
                "brightness_move_stop_2",
            ]),
        ],
        meta: {multiEndpoint: true},
    },
    {
        zigbeeModel: ["501.34"],
        model: "501.34",
        vendor: "Paulmann",
        description: "Smart switch 4 buttons white",
        fromZigbee: [fz.command_on, fz.command_off, fz.battery, fz.command_move, fz.command_stop],
        toZigbee: [],
        exposes: [
            e.battery(),
            e.action([
                "on_1",
                "off_1",
                "on_2",
                "off_2",
                "brightness_move_up_1",
                "brightness_move_down_1",
                "brightness_stop_1",
                "brightness_move_up_2",
                "brightness_move_down_2",
                "brightness_stop_2",
            ]),
        ],
        meta: {multiEndpoint: true},
    },
    {
        zigbeeModel: ["H036-0500"],
        model: "968.93",
        vendor: "Paulmann",
        description: "URail rail adapter smart home Zigbee on/off/dimm",
        extend: [m.light()],
    },
    {
        zigbeeModel: ["H036-0007"],
        model: "929.66",
        vendor: "Paulmann",
        description: "Smart home Zigbee LED module coin 1x2.5W RGBW",
        extend: [m.light({colorTemp: {range: undefined}, color: {modes: ["xy", "hs"]}})],
    },
    {
        zigbeeModel: ["50131"],
        model: "501.31",
        vendor: "Paulmann",
        description: "Smart plug for Euro- and Schuko-sockets",
        extend: [m.onOff()],
    },
    {
        zigbeeModel: ["RGBCW_LIGHT"],
        model: "4137",
        vendor: "Paulmann",
        description: "Smart Home Zigbee LED bulb 9,3W Matt E27 RGBW",
        extend: [m.light({colorTemp: {range: [153, 370]}, color: {modes: ["xy", "hs"]}})],
    },
    {
        fingerprint: [{modelID: "RGBW Controller", manufacturerName: "Paulmann Licht"}],
        model: "94191",
        vendor: "Paulmann",
        description: "Plug & shine LED strip",
        extend: [m.light({colorTemp: {range: [153, 370]}, color: {modes: ["xy", "hs"]}})],
    },
    {
        zigbeeModel: ["H036-0006"],
        model: "929.63",
        vendor: "Paulmann",
        description: "SmartHome Zigbee LED-Modul Coin 1x6W Tunable White",
        extend: [m.light({colorTemp: {range: undefined}})],
    },
    {
        zigbeeModel: ["H036-0005"],
        model: "929.60",
        vendor: "Paulmann",
        description: "SmartHome Zigbee LED-Modul Coin 1x6W White",
        extend: [m.light()],
    },
    {
        fingerprint: [{modelID: "RGBW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC413"}],
        model: "924.70",
        vendor: "Paulmann",
        description: "LED RGBW+ Module Recessed Light Zigbee Base Coin Single",
        extend: [m.light({colorTemp: {range: [153, 370]}, color: {modes: ["xy", "hs"]}})],
    },
    {
        zigbeeModel: ["371000001"],
        model: "371000001",
        vendor: "Paulmann",
        description: "SmartHome led spot tuneable white",
        extend: [m.light({colorTemp: {range: undefined}})],
    },
    {
        fingerprint: [{modelID: "RGBW", manufacturerName: "Paulmann Licht"}],
        zigbeeModel: ["371000002"],
        model: "371000002",
        vendor: "Paulmann",
        description: "Amaris LED panels", // panels are connected to controller module
        extend: [m.light({colorTemp: {range: undefined}, color: {modes: ["xy", "hs"]}})],
        // color temp range undefined = 150-500, which is too much should be most likely 153-370 instead
    },
    {
        zigbeeModel: ["371050043"],
        model: "371050043",
        vendor: "Paulmann",
        description: "Solar LED house number light",
        extend: [m.onOff({powerOnBehavior: false})],
    },
    {
        zigbeeModel: ["371232040"],
        model: "371232040",
        vendor: "Paulmann",
        description: "LED panels",
        extend: [m.light({colorTemp: {range: [153, 350]}, color: {modes: ["xy", "hs"]}})],
    },
    {
        zigbeeModel: ["H036-0001"],
        model: "93999",
        vendor: "Paulmann",
        description: "Plug Shine Zigbee controller",
        extend: [m.light()],
    },
    {
        zigbeeModel: ["RemoteControl", "50067"],
        model: "500.67",
        vendor: "Paulmann",
        description: "RGB remote control",
        fromZigbee: [
            fz.command_on,
            fz.command_off,
            fz.command_toggle,
            fz.command_step,
            fz.command_move_to_color_temp,
            fz.command_move_to_color,
            fz.command_stop,
            fz.command_move,
            fz.command_color_loop_set,
            fz.command_enhanced_move_to_hue_and_saturation,
            mullerLicht.fzLocal.tint_scene,
        ],
        toZigbee: [],
        exposes: [
            e.action([
                "on",
                "off",
                "toggle",
                "brightness_step_up",
                "brightness_step_down",
                "color_temperature_move",
                "color_move",
                "brightness_stop",
                "brightness_move_down",
                "brightness_move_up",
                "color_loop_set",
                "enhanced_move_to_hue_and_saturation",
                "scene_*",
            ]),
        ],
    },
    {
        zigbeeModel: ["501.40", "50140"],
        model: "501.40",
        vendor: "Paulmann",
        description: "RGB remote control",
        extend: [
            m.deviceEndpoints({endpoints: {"1": 1, "2": 2, "3": 3, "4": 4}}),
            m.battery(),
            m.commandsOnOff(),
            m.commandsLevelCtrl(),
            m.commandsColorCtrl(),
            m.commandsScenes(),
        ],
    },
    {
        zigbeeModel: ["50141"],
        model: "501.41",
        vendor: "Paulmann",
        description: "Remote control Smart Home Zigbee 3.0 White",
        fromZigbee: [fzLocal.paulmann50141ColorTemperatureStopCommand],
        extend: [
            m.battery({percentageReporting: false}),
            m.commandsOnOff({
                commands: ["on", "off"],
            }),
            m.commandsLevelCtrl({
                commands: ["brightness_move_up", "brightness_move_down", "brightness_stop", "brightness_step_up", "brightness_step_down"],
            }),
            m.commandsColorCtrl({
                commands: [
                    "color_temperature_move_up",
                    "color_temperature_move_down",
                    "color_temperature_move_stop",
                    "color_temperature_step_up",
                    "color_temperature_step_down",
                ],
            }),
            m.commandsScenes({commands: ["store", "recall"]}),
        ],
    },
    {
        fingerprint: [{modelID: "RGB", manufacturerName: "Paulmann Licht GmbH"}],
        model: "150257",
        vendor: "Paulmann",
        description: "SimpLED SmartHome dimmable RGB LED-stripe",
        extend: [m.light({color: true})],
    },
    {
        fingerprint: [
            {modelID: "Dimmable Light", manufacturerName: "Paulmann lamp"}, // 501.22 zclVersion:2,appVersion:1,stackVersion:1,hwVersion:1,dateCode:"20190427",swBuildId:"PMLDIM0A01"
            {modelID: "Dimmable Light ", manufacturerName: "Paulmann lamp "},
        ],
        model: "501.22", // i guess not every Dimmable Light is a 501.22
        vendor: "Paulmann",
        description: "White E27 LED bulb, dimmable",
        extend: [m.light()],
    },
    {
        /* 291.xx series RGBWW lamps
         ** - 291.44 LED Birne E27 806lm 9W RGBW+ dimmbar Matt
         ** - 291.45 LED Birne E27 1055lm 11W RGBW+ dimmbar Matt
         **   - 291.51 Set of 3 Bulbs E27 1055lm
         ** - 291.46 LED Kerze E14 470lm 5W RGBW+ dimmbar Matt
         **   - 291.52 Set of 3 291.46
         ** - 291.47 LED Reflektor GU10 350lm 4,8W RGBW+ dimmbar Weiß matt
         ** - 291.48 LED Reflektor GU10 350lm 4,8W RGBW+ dimmbar Schwarz matt
         **   - 291.53 Set of 3 291.48
         ** - 291.49 LED Reflektor GU10 350lm 4,8W RGBW+ dimmbar Chrom matt
         ** - 291.50 LED Drop E14 RGBW+ 2200-6500 470lm 4,9W
         **   - 291.54 Set of 3 291.50
         **
         ** - 291.55 LED Filament Bulb E27 CCT 2200-6500
         ** - 291.56 LED Filament Bulb E27 RGBW+ 2200-6500
         **   - 291.63 Set of 3 291.56
         ** - 291.57 LED Filament Edisson E27 CCT 2200-6500
         ** - 291.58 LED Filament Edisson E27 RGBW+ 2200-6500
         ** - 291.59 LED Filament Globe G95 E27 CCT 2200-6500
         ** - 291.60 LED Filament Globe G95 E27 RGBW+ 2200-6500
         ** - 291.61 LED Filament Globe G125 E27 CCT 2200-6500
         ** - 291.62 LED Filament Globe G125 E27 RGBW+ 2200-6500
         */
        fingerprint: [
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5800", // 291.46
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5809",
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5804",
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC51104", // 291.50
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC51109", // 291.50
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5120",
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5A00", // 291.45
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5401", // white (291.47) or chrome (291.49)
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC5405", // white (291.47) or chrome (291.49)
            },
            {
                modelID: "RGBWW",
                manufacturerName: "Paulmann Licht GmbH",
                softwareBuildID: "PIIC540B", // black (291.48)
            },
        ],
        model: "PLM_RGBWW_Light",
        vendor: "Paulmann",
        description: "Smart Home Zigbee LED RGBWW 2200-6500K",
        extend: [m.identify(), m.light({colorTemp: {range: [153, 454]}, color: {modes: ["xy", "hs"]}})],
        /* article 291.52 is a set of 3 291.46, 291.53 is a set of 3 291.48
         ** for now, i prevent matching with *invalid* dateCode: "PreventMatch"
         ** maybe this whiteLable should be deleted
         */
        whiteLabel: [
            {
                vendor: "Paulmann",
                model: "291.45",
                description: "Smart Home LED Bulb E27 1055lm 11W RGBW+ dimmbar Matt",
                fingerprint: [{modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC5A00"}],
            },
            {
                vendor: "Paulmann",
                model: "291.46",
                description: "Smart Home LED Candle E14 470lm 5W Matt",
                fingerprint: [{modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC5800"}],
            },
            {
                vendor: "Paulmann",
                model: "291.47/48/49",
                description: "Smart Home LED Reflektor GU10 350lm 4,8W RGBW+",
                fingerprint: [
                    {modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC5401"},
                    {modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC5405"},
                    {modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC540B"}, // 291.48 black
                ],
            },
            {
                vendor: "Paulmann",
                model: "291.50",
                description: "Smart Home LED Drop E14 RGBW+ 2200-6500 470lm 4,9W",
                fingerprint: [
                    {modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC51104"},
                    {modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC51109"},
                ],
            },
            {
                vendor: "Paulmann",
                model: "291.51",
                description: "Set of 3 Smart Home LED 291.45",
                fingerprint: [{modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC5A00", dateCode: "PreventMatch"}],
            },
            {
                vendor: "Paulmann",
                model: "291.52",
                description: "Set of 3 Smart Home LED 291.46",
                fingerprint: [{modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC5800", dateCode: "PreventMatch"}],
            },
            {
                vendor: "Paulmann",
                model: "291.53",
                description: "Set of 3 Smart Home LED 291.48",
                fingerprint: [{modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC540B", dateCode: "PreventMatch"}],
            },
            {
                vendor: "Paulmann",
                model: "291.54",
                description: "Set of 3 Smart Home LED 291.50",
                fingerprint: [{modelID: "RGBWW", manufacturerName: "Paulmann Licht GmbH", softwareBuildID: "PIIC51109", dateCode: "PreventMatch"}],
            },
            // 291.63 Set of 3 291.56
        ],
    },
    {
        fingerprint: tuya.fingerprint("TS000F", ["_TZ3210_hjxqqofs\u0000"]),
        model: "501.39",
        vendor: "Paulmann",
        description: "Universal-switch white",
        extend: [m.onOff({powerOnBehavior: false})],
    },
    {
        zigbeeModel: ["371222402"],
        model: "371222402",
        vendor: "Paulmann",
        description: "Puric pane pendant light 6x6W dimmable",
        extend: [m.light()],
    },
    {
        zigbeeModel: ["98442", "98443"],
        model: "984.42",
        vendor: "Paulmann",
        description: "Azalena Smart Home Zigbee LED Light with motion detection (HF)",
        extend: [m.light({colorTemp: {range: [153, 370]}})],
        whiteLabel: [{vendor: "Paulmann", model: "984.43", fingerprint: [{modelID: "98443"}]}],
    },
];
