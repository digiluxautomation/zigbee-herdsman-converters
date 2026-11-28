import * as tz from "../converters/toZigbee";
import * as exposes from "../lib/exposes";
import * as light from "../lib/light";
import {logger} from "../lib/logger";
import type {Configure, DefinitionWithExtend, Expose, Fz, KeyValue, Range, Tz, Zh} from "../lib/types";
import * as utils from "../lib/utils";

const NS = "zhc:digilux";
const e = exposes.presets;
const ea = exposes.access;
const DEFAULT_COLOR_TEMP_RANGE: Range = [150, 500];

const DIGILUX_MODELS = [
    "DGL_ZBAS0D0F",
    "DGL_ZBAS0D0FDALI00",
    "DGL_ZBAS0D0FDALI01",
    "DGL_ZBAS0D0FDALI02",
    "DGL_ZBAS0D0FDALI03",
    "DGL_ZBAS0D0FDALI04",
    "DGL_ZBAS0D0FDALI05",
    "DGL_ZBAS0D0FDALI06",
    "DGL_ZBAS0D0FDALI07",
    "DGL_ZBAS0D0FDALI08",
    "DGL_ZBAS0D0FDALI09",
    "DGL_ZBAS0D0FDALI10",
    "DGL_ZBAS0D0FDALI11",
    "DGL_ZBAS0D0FDALI12",
    "DGL_ZBAS0D0FDALI13",
    "DGL_ZBAS0D0FDALI14",
    "DGL_ZBAS0D0FDALI15",
    "DGL_ZBAS0D0FDALI16",
    "DGL_ZBAS0D0FDALI17",
    "DGL_ZBAS0D0FDALI18",
    "DGL_ZBAS0D0FDALI19",
    "DGL_ZBAS0D0FDALI20",
    "DGL_ZBAS0D0FDALI21",
    "DGL_ZBAS0D0FDALI22",
    "DGL_ZBAS0D0FDALI23",
    "DGL_ZBAS0D0FDALI24",
    "DGL_ZBAS0D0FDALI25",
    "DGL_ZBAS0D0FDALI26",
    "DGL_ZBAS0D0FDALI27",
    "DGL_ZBAS0D0FDALI28",
    "DGL_ZBAS0D0FDALI29",
    "DGL_ZBAS0D0FDALI30",
    "DGL_ZB8S0D1F",
    "DGL_ZB8S0D1FDALI00",
    "DGL_ZB8S0D1FDALI01",
    "DGL_ZB8S0D1FDALI02",
    "DGL_ZB8S0D1FDALI03",
    "DGL_ZB8S0D1FDALI04",
    "DGL_ZB8S0D1FDALI05",
    "DGL_ZB8S0D1FDALI06",
    "DGL_ZB8S0D1FDALI07",
    "DGL_ZB8S0D1FDALI08",
    "DGL_ZB8S0D1FDALI09",
    "DGL_ZB8S0D1FDALI10",
    "DGL_ZB8S0D1FDALI11",
    "DGL_ZB8S0D1FDALI12",
    "DGL_ZB8S0D1FDALI13",
    "DGL_ZB8S0D1FDALI14",
    "DGL_ZB8S0D1FDALI15",
    "DGL_ZB8S0D1FDALI16",
    "DGL_ZB8S0D1FDALI17",
    "DGL_ZB8S0D1FDALI18",
    "DGL_ZB8S0D1FDALI19",
    "DGL_ZB8S0D1FDALI20",
    "DGL_ZB8S0D1FDALI21",
    "DGL_ZB8S0D1FDALI22",
    "DGL_ZB8S0D1FDALI23",
    "DGL_ZB8S0D1FDALI24",
    "DGL_ZB8S0D1FDALI25",
    "DGL_ZB8S0D1FDALI26",
    "DGL_ZB8S0D1FDALI27",
    "DGL_ZB8S0D1FDALI28",
    "DGL_ZB8S0D1FDALI29",
    "DGL_ZB8S0D1FDALI30",
    "DGL_ZB4S2D1F",
    "DGL_ZB4S2D1FDALI00",
    "DGL_ZB8S0D0F",
    "DGL_ZB8S0D0FDALI00",
    "DGL_ZB8S0D0FDALI01",
    "DGL_ZB8S0D0FDALI02",
    "DGL_ZB8S0D0FDALI03",
    "DGL_ZB8S0D0FDALI04",
    "DGL_ZB8S0D0FDALI05",
    "DGL_ZB8S0D0FDALI06",
    "DGL_ZB8S0D0FDALI07",
    "DGL_ZB8S0D0FDALI08",
    "DGL_ZB8S0D0FDALI09",
    "DGL_ZB8S0D0FDALI10",
    "DGL_ZB8S0D0FDALI11",
    "DGL_ZB8S0D0FDALI12",
    "DGL_ZB8S0D0FDALI13",
    "DGL_ZB8S0D0FDALI14",
    "DGL_ZB8S0D0FDALI15",
    "DGL_ZB8S0D0FDALI16",
    "DGL_ZB8S0D0FDALI17",
    "DGL_ZB8S0D0FDALI18",
    "DGL_ZB8S0D0FDALI19",
    "DGL_ZB8S0D0FDALI20",
    "DGL_ZB8S0D0FDALI21",
    "DGL_ZB8S0D0FDALI22",
    "DGL_ZB8S0D0FDALI23",
    "DGL_ZB8S0D0FDALI24",
    "DGL_ZB8S0D0FDALI25",
    "DGL_ZB8S0D0FDALI26",
    "DGL_ZB8S0D0FDALI27",
    "DGL_ZB8S0D0FDALI28",
    "DGL_ZB8S0D0FDALI29",
    "DGL_ZB8S0D0FDALI30",
    "DGL_ZB6S0D1F",
    "DGL_ZB6S0D0F",
    "DGL_ZB6S0D0FDALI00",
    "DGL_ZB6S0D0FDALI01",
    "DGL_ZB6S0D0FDALI02",
    "DGL_ZB6S0D0FDALI03",
    "DGL_ZB6S0D0FDALI04",
    "DGL_ZB6S0D0FDALI05",
    "DGL_ZB6S0D0FDALI06",
    "DGL_ZB6S0D0FDALI07",
    "DGL_ZB6S0D0FDALI08",
    "DGL_ZB6S0D0FDALI09",
    "DGL_ZB6S0D0FDALI10",
    "DGL_ZB6S0D0FDALI11",
    "DGL_ZB6S0D0FDALI12",
    "DGL_ZB6S0D0FDALI13",
    "DGL_ZB6S0D0FDALI14",
    "DGL_ZB6S0D0FDALI15",
    "DGL_ZB6S0D0FDALI16",
    "DGL_ZB6S0D0FDALI17",
    "DGL_ZB6S0D0FDALI18",
    "DGL_ZB6S0D0FDALI19",
    "DGL_ZB6S0D0FDALI20",
    "DGL_ZB6S0D0FDALI21",
    "DGL_ZB6S0D0FDALI22",
    "DGL_ZB6S0D0FDALI23",
    "DGL_ZB6S0D0FDALI24",
    "DGL_ZB6S0D0FDALI25",
    "DGL_ZB6S0D0FDALI26",
    "DGL_ZB6S0D0FDALI27",
    "DGL_ZB6S0D0FDALI28",
    "DGL_ZB6S0D0FDALI29",
    "DGL_ZB6S0D0FDALI30",
    "DGL_ZB4S0D1F",
    "DGL_ZB4S0D1FDALI00",
    "DGL_ZB4S0D1FDALI01",
    "DGL_ZB4S0D1FDALI02",
    "DGL_ZB4S0D1FDALI03",
    "DGL_ZB4S0D1FDALI04",
    "DGL_ZB4S0D1FDALI05",
    "DGL_ZB4S0D1FDALI06",
    "DGL_ZB4S0D1FDALI07",
    "DGL_ZB4S0D1FDALI08",
    "DGL_ZB4S0D1FDALI09",
    "DGL_ZB4S0D1FDALI10",
    "DGL_ZB4S0D1FDALI11",
    "DGL_ZB4S0D1FDALI12",
    "DGL_ZB4S0D1FDALI13",
    "DGL_ZB4S0D1FDALI14",
    "DGL_ZB4S0D1FDALI15",
    "DGL_ZB4S0D1FDALI16",
    "DGL_ZB4S0D1FDALI17",
    "DGL_ZB4S0D1FDALI18",
    "DGL_ZB4S0D1FDALI19",
    "DGL_ZB4S0D1FDALI20",
    "DGL_ZB4S0D1FDALI21",
    "DGL_ZB4S0D1FDALI22",
    "DGL_ZB4S0D1FDALI23",
    "DGL_ZB4S0D1FDALI24",
    "DGL_ZB4S0D1FDALI25",
    "DGL_ZB4S0D1FDALI26",
    "DGL_ZB4S0D1FDALI27",
    "DGL_ZB4S0D1FDALI28",
    "DGL_ZB4S0D1FDALI29",
    "DGL_ZB4S0D1FDALI30",
    "DGL_ZB2S1D1F",
    "DGL_ZB4S0D0F",
    "DGL_ZB4S0D0FDALI00",
    "DGL_ZB4S0D0FDALI01",
    "DGL_ZB4S0D0FDALI02",
    "DGL_ZB4S0D0FDALI03",
    "DGL_ZB4S0D0FDALI04",
    "DGL_ZB4S0D0FDALI05",
    "DGL_ZB4S0D0FDALI06",
    "DGL_ZB4S0D0FDALI07",
    "DGL_ZB4S0D0FDALI08",
    "DGL_ZB4S0D0FDALI09",
    "DGL_ZB4S0D0FDALI10",
    "DGL_ZB4S0D0FDALI11",
    "DGL_ZB4S0D0FDALI12",
    "DGL_ZB4S0D0FDALI13",
    "DGL_ZB4S0D0FDALI14",
    "DGL_ZB4S0D0FDALI15",
    "DGL_ZB4S0D0FDALI16",
    "DGL_ZB4S0D0FDALI17",
    "DGL_ZB4S0D0FDALI18",
    "DGL_ZB4S0D0FDALI19",
    "DGL_ZB4S0D0FDALI20",
    "DGL_ZB4S0D0FDALI21",
    "DGL_ZB4S0D0FDALI22",
    "DGL_ZB4S0D0FDALI23",
    "DGL_ZB4S0D0FDALI24",
    "DGL_ZB4S0D0FDALI25",
    "DGL_ZB4S0D0FDALI26",
    "DGL_ZB4S0D0FDALI27",
    "DGL_ZB4S0D0FDALI28",
    "DGL_ZB4S0D0FDALI29",
    "DGL_ZB4S0D0FDALI30",
    "DGL_ZB6SCENE",
    "DGL_ZB2S1D0F",
    "DGL_ZB3S0D0F",
    "DGL_ZB2S0D0F",
    "DGL_ZB0S2D0F",
    "DGL_ZBL0S2D0F",
    "DGL_ZB2C0D0F",
    "DGL_ZB1C0D0F",
    "DGL_ZB0S0D1F",
    "DGL_ZB0S1D0F",
    "DGL_ZB1S0D0F",
    "DGL_CCTDRIVER",
    "DGL_DALIMASTER00",
    "DGL_DALIMASTER01",
    "DGL_DALIMASTER02",
    "DGL_DALIMASTER03",
    "DGL_DALIMASTER04",
    "DGL_DALIMASTER05",
    "DGL_DALIMASTER06",
    "DGL_DALIMASTER07",
    "DGL_DALIMASTER08",
    "DGL_DALIMASTER09",
    "DGL_DALIMASTER10",
    "DGL_DALIMASTER11",
    "DGL_DALIMASTER12",
    "DGL_DALIMASTER13",
    "DGL_DALIMASTER14",
    "DGL_DALIMASTER15",
    "DGL_DALIMASTER16",
    "DGL_DALIMASTER17",
    "DGL_DALIMASTER18",
    "DGL_DALIMASTER19",
    "DGL_DALIMASTER20",
    "DGL_DALIMASTER21",
    "DGL_DALIMASTER22",
    "DGL_DALIMASTER23",
    "DGL_DALIMASTER24",
    "DGL_DALIMASTER25",
    "DGL_DALIMASTER26",
    "DGL_DALIMASTER27",
    "DGL_DALIMASTER28",
    "DGL_DALIMASTER29",
    "DGL_DALIMASTER30",
    "DGL_ZBDS0D0F",
    "DGL_ZBRNGEXT",
] as const;

function getColorTempRangeAndPresets(entity: Zh.Endpoint | Zh.Group): {range: Range; presets: Record<string, number>} {
    const [rawMin, rawMax] = light.findColorTempRange(entity);
    const range: Range = [rawMin ?? DEFAULT_COLOR_TEMP_RANGE[0], rawMax ?? DEFAULT_COLOR_TEMP_RANGE[1]];
    return {
        range,
        presets: {
            warmest: range[1],
            warm: 454,
            neutral: 370,
            cool: 250,
            coolest: range[0],
        },
    };
}

function assertColorTempEntity(entity: Zh.Endpoint | Zh.Group): void {
    if (utils.isGroup(entity)) {
        utils.assertGroup(entity);
        return;
    }

    utils.assertEndpoint(entity);
    if (!entity.supportsInputCluster("lightingColorCtrl")) {
        throw new Error(`Endpoint ${entity.ID} does not support lightingColorCtrl`);
    }
}

function resolveColorTempMired(entity: Zh.Endpoint | Zh.Group, key: string, value: unknown, allowPrevious = false): number {
    const {range, presets} = getColorTempRangeAndPresets(entity);
    const lookup: Record<string, number> = allowPrevious ? {...presets, previous: 65535} : presets;

    let targetValue = value;
    if (key === "color_temp_percent") {
        utils.assertNumber(targetValue);
        targetValue = utils.mapNumberRange(targetValue, 0, 100, range[0], range[1]);
    } else if (utils.isString(targetValue) && targetValue in lookup) {
        targetValue = lookup[targetValue];
    }

    const numericValue = Number(targetValue);
    utils.assertNumber(numericValue);
    if (allowPrevious && numericValue === 65535) {
        return 65535;
    }
    return light.clampColorTemp(Math.round(numericValue), range[0], range[1]);
}

async function readColorCtrlAttribute(
    entity: Zh.Endpoint | Zh.Group,
    key: string,
    attribute: "colorTemperature" | "startUpColorTemperature",
): Promise<void> {
    if (utils.isGroup(entity)) {
        throw new Error(`GET is not supported for groups (key: ${key})`);
    }

    utils.assertEndpoint(entity);
    if (!entity.supportsInputCluster("lightingColorCtrl")) {
        throw new Error(`No GET implementation for key '${key}' on endpoint ${entity.ID}`);
    }

    await entity.read("lightingColorCtrl", [attribute]);
}

const digiluxTz: Tz.Converter = {
    key: ["state", "brightness", "position", "tilt"],

    convertSet: async (entity, key, value, meta) => {
        if (utils.isGroup(entity)) {
            utils.assertGroup(entity);

            if (key === "position" || key === "tilt") {
                return await tz.cover_position_tilt.convertSet(entity, key, value, meta);
            }

            if (key === "brightness") {
                return await tz.light_onoff_brightness.convertSet(entity, key, value, meta);
            }

            if (key === "state") {
                const state = utils.isString(meta.message.state) ? meta.message.state.toLowerCase() : null;
                if (state === "open" || state === "close" || state === "stop") {
                    return await tz.cover_state.convertSet(entity, key, value, meta);
                }
                if (state === "on" || state === "off" || state === "toggle") {
                    if (meta.message.brightness !== undefined) {
                        return await tz.light_onoff_brightness.convertSet(entity, key, value, meta);
                    }
                    return await tz.on_off.convertSet(entity, key, value, meta);
                }
            }

            return await tz.on_off.convertSet(entity, key, value, meta);
        }

        utils.assertEndpoint(entity);

        if (entity.supportsInputCluster("closuresWindowCovering")) {
            if (key === "state") {
                return await tz.cover_state.convertSet(entity, key, value, meta);
            }

            if (key === "position" || key === "tilt") {
                return await tz.cover_position_tilt.convertSet(entity, key, value, meta);
            }
        }

        if (entity.supportsInputCluster("genLevelCtrl")) {
            return await tz.light_onoff_brightness.convertSet(entity, key, value, meta);
        }

        return await tz.on_off.convertSet(entity, key, value, meta);
    },

    convertGet: async (entity, key, _meta) => {
        if (utils.isGroup(entity)) {
            throw new Error(`GET is not supported for groups (key: ${key})`);
        }

        utils.assertEndpoint(entity);

        if (key === "state") {
            const reads: Promise<unknown>[] = [];

            if (entity.supportsInputCluster("genOnOff")) {
                reads.push(entity.read("genOnOff", ["onOff"]));
            }

            if (entity.supportsInputCluster("genLevelCtrl")) {
                reads.push(entity.read("genLevelCtrl", ["currentLevel"]));
            }

            if (entity.supportsInputCluster("lightingColorCtrl")) {
                reads.push(entity.read("lightingColorCtrl", ["colorTemperature"]));
            }

            if (reads.length === 0) {
                // Window coverings and report-based endpoints do not poll state via read()
                return;
            }

            await Promise.all(reads);
            return;
        }

        if (key === "position" && entity.supportsInputCluster("closuresWindowCovering")) {
            // Position is autonomously reported by the device; do not send read (0x00)
            return;
        }

        if (key === "brightness" && entity.supportsInputCluster("genLevelCtrl")) {
            await entity.read("genLevelCtrl", ["currentLevel"]);
            return;
        }

        throw new Error(`No GET implementation for key '${key}' on endpoint ${entity.ID}`);
    },
};

const digiluxColorTempTz: Tz.Converter = {
    key: ["color_temp", "color_temp_percent"],
    options: tz.light_color_colortemp.options,

    convertSet: async (entity, key, value, meta) => {
        assertColorTempEntity(entity);
        const mired = resolveColorTempMired(entity, key, value);
        return await tz.light_color_colortemp.convertSet(entity, "color_temp", mired, meta);
    },

    convertGet: async (entity, key, _meta) => {
        await readColorCtrlAttribute(entity, key, "colorTemperature");
    },
};

const digiluxColorTempStartupTz: Tz.Converter = {
    key: ["color_temp_startup"],

    convertSet: async (entity, key, value, meta) => {
        assertColorTempEntity(entity);
        const resolved = resolveColorTempMired(entity, key, value, true);
        return await tz.light_colortemp_startup.convertSet(entity, key, resolved, meta);
    },

    convertGet: async (entity, key, _meta) => {
        await readColorCtrlAttribute(entity, key, "startUpColorTemperature");
    },
};

const digiluxFromZigbee: DefinitionWithExtend["fromZigbee"] = [
    {
        cluster: "closuresWindowCovering",
        type: ["attributeReport", "readResponse"],
        convert: (_model, msg) => {
            const result: KeyValue = {};
            const ep = msg.endpoint.ID;

            // 1. Operational Status (0x000A / operationalStatus)
            // Bit 0-1: 00 = Stopped, 01 = Opening, 10 = Closing
            const operStatus = msg.data.operationalStatus ?? msg.data[0x000a];
            if (typeof operStatus === "number") {
                const motorState = operStatus & 0x03;
                if (motorState === 0x01) {
                    result[`state_${ep}`] = "OPENING";
                    result[`moving_${ep}`] = "OPEN";
                } else if (motorState === 0x02) {
                    result[`state_${ep}`] = "CLOSING";
                    result[`moving_${ep}`] = "CLOSE";
                } else if (motorState === 0x00) {
                    result[`moving_${ep}`] = "STOP";
                }
            }

            // 2. Current Position Lift Percentage (0x0008)
            // Zigbee: 0% = Fully Open, 100% = Fully Closed
            // Home Assistant / Z2M: 100% = Fully Open, 0% = Fully Closed
            if (msg.data.currentPositionLiftPercentage !== undefined) {
                const position = 100 - msg.data.currentPositionLiftPercentage;
                result[`position_${ep}`] = position;

                if (!result[`state_${ep}`] || result[`state_${ep}`] === "STOP") {
                    result[`state_${ep}`] = position > 0 ? "OPEN" : "CLOSE";
                }
            }

            return result;
        },
    } satisfies Fz.Converter<"closuresWindowCovering", undefined, ["attributeReport", "readResponse"]>,
    {
        cluster: "genOnOff",
        type: ["attributeReport", "readResponse"],
        convert: (_model, msg) => {
            if (msg.data.onOff === undefined) {
                return;
            }
            return {
                [`state_${msg.endpoint.ID}`]: msg.data.onOff ? "ON" : "OFF",
            };
        },
    } satisfies Fz.Converter<"genOnOff", undefined, ["attributeReport", "readResponse"]>,
    {
        cluster: "genLevelCtrl",
        type: ["attributeReport", "readResponse"],
        convert: (_model, msg) => {
            if (msg.data.currentLevel === undefined) {
                return;
            }
            return {
                [`brightness_${msg.endpoint.ID}`]: msg.data.currentLevel,
            };
        },
    } satisfies Fz.Converter<"genLevelCtrl", undefined, ["attributeReport", "readResponse"]>,
    {
        cluster: "lightingColorCtrl",
        type: ["attributeReport", "readResponse"],
        convert: (_model, msg) => {
            if (msg.data.colorTemperature === undefined) {
                return;
            }
            return {
                [`color_temp_${msg.endpoint.ID}`]: msg.data.colorTemperature,
            };
        },
    } satisfies Fz.Converter<"lightingColorCtrl", undefined, ["attributeReport", "readResponse"]>,
    {
        cluster: "genBinaryInput",
        type: ["attributeReport", "readResponse"],
        convert: (_model, msg) => {
            if (msg.data.presentValue === undefined) {
                return;
            }
            return {
                [`scene_${msg.endpoint.ID}`]: msg.data.presentValue ? "ON" : "OFF",
            };
        },
    } satisfies Fz.Converter<"genBinaryInput", undefined, ["attributeReport", "readResponse"]>,
];

const digiluxEndpoint: DefinitionWithExtend["endpoint"] = (device) => {
    const result: {[s: string]: number} = {};
    for (const ep of device.endpoints || []) {
        result[`${ep.ID}`] = ep.ID;
    }
    return result;
};

const digiluxExposes: DefinitionWithExtend["exposes"] = (device) => {
    const result: Expose[] = [];
    if (!utils.isDummyDevice(device)) {
        for (const ep of device.endpoints || []) {
            if (ep.inputClusters.includes(258)) {
                result.push(e.cover().withPosition().withEndpoint(`${ep.ID}`));
                result.push(e.enum("moving", ea.STATE, ["STOP", "OPEN", "CLOSE"]).withEndpoint(`${ep.ID}`));
            } else if (ep.inputClusters.includes(6) && ep.inputClusters.includes(8) && ep.inputClusters.includes(768)) {
                result.push(e.light_brightness_colortemp(DEFAULT_COLOR_TEMP_RANGE).withEndpoint(`${ep.ID}`));
            } else if (ep.inputClusters.includes(6) && ep.inputClusters.includes(8)) {
                result.push(e.light_brightness().withEndpoint(`${ep.ID}`));
            } else if (ep.inputClusters.includes(6)) {
                result.push(e.switch().withEndpoint(`${ep.ID}`));
            }

            if (ep.inputClusters.includes(15)) {
                result.push(e.binary("scene", ea.STATE, "ON", "OFF").withEndpoint(`${ep.ID}`));
            }
        }
    }
    return result;
};

async function tryConfigureCluster(epId: number, label: string, action: () => Promise<void>): Promise<void> {
    try {
        await action();
    } catch (err) {
        logger.warning(`Bind ${label} failed for EP ${epId}: ${err}`, NS);
    }
}

const digiluxConfigure: Configure = async (device, coordinatorEndpoint) => {
    // ZCL: maximumReportInterval 0xFFFF disables reporting (also clears prior config).
    const disableReporting = (device.modelID || "").includes("DALI");
    const reportingInterval = disableReporting
        ? {minimumReportInterval: 0xffff, maximumReportInterval: 0xffff, reportableChange: 0}
        : {minimumReportInterval: 0, maximumReportInterval: 3600, reportableChange: 1};

    for (const ep of device.endpoints || []) {
        if (ep.inputClusters.includes(6)) {
            await tryConfigureCluster(ep.ID, "OnOff", async () => {
                await ep.bind("genOnOff", coordinatorEndpoint);
                await ep.configureReporting("genOnOff", [{attribute: "onOff", ...reportingInterval}]);
                await ep.read("genOnOff", ["onOff"]);
            });
        }

        if (ep.inputClusters.includes(8)) {
            await tryConfigureCluster(ep.ID, "LevelCtrl", async () => {
                await ep.bind("genLevelCtrl", coordinatorEndpoint);
                await ep.configureReporting("genLevelCtrl", [{attribute: "currentLevel", ...reportingInterval}]);
                await ep.read("genLevelCtrl", ["currentLevel"]);
            });
        }

        if (ep.inputClusters.includes(15)) {
            await tryConfigureCluster(ep.ID, "BinaryInput", async () => {
                await ep.bind("genBinaryInput", coordinatorEndpoint);
                await ep.configureReporting("genBinaryInput", [{attribute: "presentValue", ...reportingInterval}]);
                await ep.read("genBinaryInput", ["presentValue"]);
            });
        }

        if (ep.inputClusters.includes(768)) {
            await tryConfigureCluster(ep.ID, "ColorCtrl", async () => {
                await ep.bind("lightingColorCtrl", coordinatorEndpoint);
                await ep.configureReporting("lightingColorCtrl", [{attribute: "colorTemperature", ...reportingInterval}]);
                await ep.read("lightingColorCtrl", ["colorTemperature"]);
            });
        }

        if (ep.inputClusters.includes(258)) {
            await tryConfigureCluster(ep.ID, "WindowCovering", async () => {
                await ep.bind("closuresWindowCovering", coordinatorEndpoint);
                await ep.configureReporting("closuresWindowCovering", [
                    {attribute: "currentPositionLiftPercentage", ...reportingInterval},
                    {
                        attribute: {ID: 0x000a, type: 0x18}, // operationalStatus (bitmap8)
                        minimumReportInterval: 0,
                        maximumReportInterval: 3600,
                        reportableChange: 0,
                    },
                ]);
            });
        }
    }
};

function createDigiluxDefinition(modelID: string): DefinitionWithExtend {
    return {
        fingerprint: [{manufacturerName: "Digilux", modelID}],
        model: modelID,
        vendor: "Digilux",
        description: "Digilux Smart Panel",
        fromZigbee: digiluxFromZigbee,
        toZigbee: [digiluxTz, digiluxColorTempTz, digiluxColorTempStartupTz],
        endpoint: digiluxEndpoint,
        exposes: digiluxExposes,
        configure: digiluxConfigure,
    };
}

export const definitions: DefinitionWithExtend[] = DIGILUX_MODELS.map(createDigiluxDefinition);
