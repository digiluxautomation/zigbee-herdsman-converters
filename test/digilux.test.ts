import {describe, expect, it, vi} from "vitest";
import {findByDevice} from "../src/index";
import type {Definition, Fz, Tz} from "../src/lib/types";
import {mockDevice, reportingItem} from "./utils";

function makeFzMeta(): Fz.Meta {
    return {
        state: {},
        device: null,
        deviceExposesChanged: vi.fn(),
    };
}

function makeTzMeta(mapped: Definition, message: Record<string, unknown>, state: Record<string, unknown> = {}): Tz.Meta {
    return {
        message,
        device: undefined,
        mapped,
        options: {},
        state,
        endpoint_name: undefined,
        publish: vi.fn(),
    };
}

describe("Digilux", () => {
    it("resolves Digilux models via fingerprint and returns empty exposes for dummy device", async () => {
        for (const modelID of ["DGL_ZB8S0D1F", "DGL_DALIMASTER00", "DGL_ZB2C0D0F", "DGL_CCTDRIVER"]) {
            const device = mockDevice({manufacturerName: "Digilux", modelID, endpoints: []});
            const def = await findByDevice(device);
            expect(def.model).toBe(modelID);
            expect(def.vendor).toBe("Digilux");
            expect(typeof def.exposes).toBe("function");
            if (typeof def.exposes === "function") {
                expect(def.exposes({isDummyDevice: true}, {})).toStrictEqual([]);
            }
        }
    });

    it("dynamically builds endpoints and exposes from endpoint input clusters", async () => {
        const device = mockDevice({
            manufacturerName: "Digilux",
            modelID: "DGL_ZB8S0D1F",
            endpoints: [
                {ID: 1, inputClusterIDs: [6]},
                {ID: 2, inputClusterIDs: [6, 8]},
                {ID: 3, inputClusterIDs: [6, 8, 768]},
                {ID: 4, inputClusterIDs: [258]},
                {ID: 5, inputClusterIDs: [15]},
            ],
        });
        const def = await findByDevice(device);

        expect(def.endpoint(device)).toStrictEqual({"1": 1, "2": 2, "3": 3, "4": 4, "5": 5});

        const exposes = typeof def.exposes === "function" ? def.exposes(device, {}) : def.exposes;
        const summaries = exposes.map((exp) => ({
            type: exp.type,
            endpoint: exp.endpoint,
            property: exp.property,
            features: exp.features?.map((f) => f.property),
        }));

        expect(summaries).toStrictEqual([
            {type: "switch", endpoint: "1", property: undefined, features: ["state_1"]},
            {type: "light", endpoint: "2", property: undefined, features: ["state_2", "brightness_2"]},
            {
                type: "light",
                endpoint: "3",
                property: undefined,
                features: ["state_3", "brightness_3", "color_temp_3", "color_temp_startup_3"],
            },
            {type: "cover", endpoint: "4", property: undefined, features: ["state_4", "position_4"]},
            {type: "enum", endpoint: "4", property: "moving_4", features: undefined},
            {type: "binary", endpoint: "5", property: "scene_5", features: undefined},
        ]);
    });

    it("converts fromZigbee reports and ignores undefined payloads", async () => {
        const device = mockDevice({
            manufacturerName: "Digilux",
            modelID: "DGL_ZB2C0D0F",
            endpoints: [{ID: 1, inputClusterIDs: [6, 8, 768, 258, 15]}],
        });
        const def = await findByDevice(device);
        const ep = device.getEndpoint(1);
        const meta = makeFzMeta();

        const findFz = (cluster: string) => def.fromZigbee.find((c) => c.cluster === cluster);
        const makeMsg = (cluster: string, type: Fz.Message<string>["type"], data: Record<string, unknown>): Fz.Message<string> => ({
            data,
            endpoint: ep,
            device,
            meta: null,
            groupID: 0,
            type,
            cluster,
            linkquality: 100,
        });

        const onOffFz = findFz("genOnOff");
        expect(onOffFz.convert(def, makeMsg("genOnOff", "attributeReport", {onOff: 1}), vi.fn(), {}, meta)).toStrictEqual({state_1: "ON"});
        expect(onOffFz.convert(def, makeMsg("genOnOff", "attributeReport", {}), vi.fn(), {}, meta)).toBeUndefined();

        const levelFz = findFz("genLevelCtrl");
        expect(levelFz.convert(def, makeMsg("genLevelCtrl", "attributeReport", {currentLevel: 128}), vi.fn(), {}, meta)).toStrictEqual({
            brightness_1: 128,
        });
        expect(levelFz.convert(def, makeMsg("genLevelCtrl", "attributeReport", {}), vi.fn(), {}, meta)).toBeUndefined();

        const colorFz = findFz("lightingColorCtrl");
        expect(colorFz.convert(def, makeMsg("lightingColorCtrl", "readResponse", {colorTemperature: 350}), vi.fn(), {}, meta)).toStrictEqual({
            color_temp_1: 350,
        });
        expect(colorFz.convert(def, makeMsg("lightingColorCtrl", "readResponse", {}), vi.fn(), {}, meta)).toBeUndefined();

        const sceneFz = findFz("genBinaryInput");
        expect(sceneFz.convert(def, makeMsg("genBinaryInput", "attributeReport", {presentValue: 1}), vi.fn(), {}, meta)).toStrictEqual({
            scene_1: "ON",
        });

        const coverFz = findFz("closuresWindowCovering");
        expect(
            coverFz.convert(def, makeMsg("closuresWindowCovering", "attributeReport", {operationalStatus: 0x01}), vi.fn(), {}, meta),
        ).toStrictEqual({state_1: "OPENING", moving_1: "OPEN"});
        expect(
            coverFz.convert(
                def,
                makeMsg("closuresWindowCovering", "attributeReport", {
                    operationalStatus: 0x00,
                    currentPositionLiftPercentage: 25,
                }),
                vi.fn(),
                {},
                meta,
            ),
        ).toStrictEqual({moving_1: "STOP", position_1: 75, state_1: "OPEN"});
    });

    it("handles toZigbee get/set requests across clusters", async () => {
        const device = mockDevice({
            manufacturerName: "Digilux",
            modelID: "DGL_CCTDRIVER",
            endpoints: [
                {
                    ID: 1,
                    inputClusters: ["genOnOff", "genLevelCtrl", "lightingColorCtrl"],
                    attributes: {lightingColorCtrl: {colorTempPhysicalMin: 150, colorTempPhysicalMax: 500}},
                },
                {ID: 2, inputClusters: ["closuresWindowCovering"]},
            ],
        });
        const def = await findByDevice(device);
        const stateTz = def.toZigbee.find((c) => c.key?.includes("state"));
        const colorTempTz = def.toZigbee.find((c) => c.key?.includes("color_temp"));
        const colorTempStartupTz = def.toZigbee.find((c) => c.key?.includes("color_temp_startup"));
        expect(stateTz).toBeDefined();
        expect(colorTempTz).toBeDefined();
        expect(colorTempStartupTz).toBeDefined();
        expect(colorTempTz).not.toBe(stateTz);

        const ep1 = device.getEndpoint(1);
        const ep2 = device.getEndpoint(2);

        await stateTz.convertGet(ep1, "state", makeTzMeta(def, {}));
        expect(ep1.read).toHaveBeenCalledWith("genOnOff", ["onOff"]);
        expect(ep1.read).toHaveBeenCalledWith("genLevelCtrl", ["currentLevel"]);
        expect(ep1.read).toHaveBeenCalledWith("lightingColorCtrl", ["colorTemperature"]);

        await colorTempTz.convertGet(ep1, "color_temp", makeTzMeta(def, {}));
        await colorTempStartupTz.convertGet(ep1, "color_temp_startup", makeTzMeta(def, {}));
        expect(ep1.read).toHaveBeenCalledWith("lightingColorCtrl", ["startUpColorTemperature"]);

        await stateTz.convertGet(ep2, "position", makeTzMeta(def, {}));
        expect(ep2.read).not.toHaveBeenCalled();

        await expect(stateTz.convertGet(ep1, "tilt", makeTzMeta(def, {}))).rejects.toThrow(
            "No GET implementation for key 'tilt' on endpoint 1",
        );

        await colorTempTz.convertSet(ep1, "color_temp", 300, makeTzMeta(def, {state: "ON", color_temp: 300}));
        expect(ep1.command).toHaveBeenCalledWith(
            "lightingColorCtrl",
            "moveToColorTemp",
            expect.objectContaining({colortemp: 300}),
            expect.anything(),
        );

        // Handles presets, percent, and startup values even when colorTempPhysicalMin/Max are absent on the endpoint.
        const uncachedDevice = mockDevice({
            manufacturerName: "Digilux",
            modelID: "DGL_CCTDRIVER",
            endpoints: [{ID: 1, inputClusters: ["genOnOff", "genLevelCtrl", "lightingColorCtrl"]}],
        });
        const uncachedEp1 = uncachedDevice.getEndpoint(1);
        await colorTempTz.convertSet(uncachedEp1, "color_temp", "coolest", makeTzMeta(def, {color_temp: "coolest"}));
        expect(uncachedEp1.command).toHaveBeenCalledWith(
            "lightingColorCtrl",
            "moveToColorTemp",
            expect.objectContaining({colortemp: 150}),
            expect.anything(),
        );
        await colorTempTz.convertSet(uncachedEp1, "color_temp", "warmest", makeTzMeta(def, {color_temp: "warmest"}));
        expect(uncachedEp1.command).toHaveBeenCalledWith(
            "lightingColorCtrl",
            "moveToColorTemp",
            expect.objectContaining({colortemp: 500}),
            expect.anything(),
        );
        await colorTempStartupTz.convertSet(uncachedEp1, "color_temp_startup", "previous", makeTzMeta(def, {color_temp_startup: "previous"}));
        expect(uncachedEp1.write).toHaveBeenCalledWith(
            "lightingColorCtrl",
            {startUpColorTemperature: 65535},
            expect.anything(),
        );
    });

    it("configures standard vs DALI reporting intervals and reads colorTemperature", async () => {
        const coord = mockDevice({modelID: "Coordinator", endpoints: [{ID: 1}]}).getEndpoint(1);

        const stdDevice = mockDevice({
            manufacturerName: "Digilux",
            modelID: "DGL_CCTDRIVER",
            endpoints: [
                {ID: 1, inputClusters: ["genOnOff", "genLevelCtrl", "lightingColorCtrl"]},
                {ID: 2, inputClusters: ["closuresWindowCovering"]},
            ],
        });
        const stdDef = await findByDevice(stdDevice);
        await stdDef.configure(stdDevice, coord, stdDef);

        const stdEp1 = stdDevice.getEndpoint(1);
        const stdEp2 = stdDevice.getEndpoint(2);
        expect(stdEp1.configureReporting).toHaveBeenCalledWith("genOnOff", [reportingItem("onOff", 0, 3600, 1)]);
        expect(stdEp1.configureReporting).toHaveBeenCalledWith("genLevelCtrl", [reportingItem("currentLevel", 0, 3600, 1)]);
        expect(stdEp1.configureReporting).toHaveBeenCalledWith("lightingColorCtrl", [reportingItem("colorTemperature", 0, 3600, 1)]);
        expect(stdEp1.read).toHaveBeenCalledWith("lightingColorCtrl", ["colorTemperature"]);
        expect(stdEp2.configureReporting).toHaveBeenCalledWith("closuresWindowCovering", [
            reportingItem("currentPositionLiftPercentage", 0, 3600, 1),
            {
                attribute: {ID: 0x000a, type: 0x18},
                minimumReportInterval: 0,
                maximumReportInterval: 3600,
                reportableChange: 0,
            },
        ]);

        const daliDevice = mockDevice({
            manufacturerName: "Digilux",
            modelID: "DGL_DALIMASTER00",
            endpoints: [{ID: 1, inputClusters: ["genOnOff", "genLevelCtrl"]}],
        });
        const daliDef = await findByDevice(daliDevice);
        await daliDef.configure(daliDevice, coord, daliDef);

        const daliEp1 = daliDevice.getEndpoint(1);
        expect(daliEp1.configureReporting).toHaveBeenCalledWith("genOnOff", [reportingItem("onOff", 0xffff, 0xffff, 0)]);
        expect(daliEp1.configureReporting).toHaveBeenCalledWith("genLevelCtrl", [reportingItem("currentLevel", 0xffff, 0xffff, 0)]);
    });
});
