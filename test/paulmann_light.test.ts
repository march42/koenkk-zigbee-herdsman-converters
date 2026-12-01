import {expect, test} from "vitest";
import {findByDevice} from "../src/index";
import {mockDevice} from "./utils";

// light_devices is an array of maps
//  expected result of device discovery
//  comment is explanation of the device entry
//  mock is the argument map for calling mockDevice
const rgbw_devices = [
    {
        model: "500.47",
        expected: "500.47",
        comment: "model 500.47 Smart Home Zigbee MaxLED RGBW controller",
        mock: {
            modelID: "RGBW",
            //manufacturerID: 4509,
            manufacturerName: "Paulmann Licht GmbH",
            ieeeAddr: "0x00158d0000500470",
            softwareBuildID: "1400-0001",
            //dateCode: "Jan 24 2019",
            //appVersion: 6,
            //hwVersion: 1,
            //stackVersion: 1,
            //zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    {
        model: "500.54",
        expected: "Paulmann RGBW Light",
        comment: "model 500.54 Soret SmartHome E27 Bulb Opal 7,5W 650lm, RGB and tuneable white 2700K-6500K",
        mock: {
            modelID: "RGBW light ",
            manufacturerID: 4509,
            manufacturerName: "Paulmann Licht GmbH ",
            ieeeAddr: "0x00158d0000500540",
            softwareBuildID: "1218-0909",
            dateCode: "Jan 24 2019",
            appVersion: 6,
            hwVersion: 1,
            stackVersion: 1,
            zclVersion: 2,
            endpoints: [{ID: 1}],
            //lightingColorCtrl: {colorTempPhysicalMin:153,colorTempPhysicalMax:370}
        },
    },
    {
        model: "500.63",
        expected: "Paulmann RGBW Light",
        comment: "model 500.63 Smart Home Zigbee LED Reflektor 3,5W GU10 RGBW dimmbar",
        mock: {
            modelID: "RGBW light ",
            //manufacturerID: 4509,
            manufacturerName: "Paulmann Licht GmbH ",
            ieeeAddr: "0x00158d0000500630",
            //softwareBuildID: "1218-0909",
            //dateCode: "Jan 24 2019",
            //appVersion: 6,
            //hwVersion: 1,
            //stackVersion: 1,
            //zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    {
        model: "948.47",
        expected: "Paulmann RGBW Light",
        comment: "model 948.47",
        mock: {
            modelID: "RGBW",
            //manufacturerID: 4509,
            manufacturerName: "Paulmann Licht GmbH",
            ieeeAddr: "0x00158d0000948470",
            //softwareBuildID: "1400-0001",
            //dateCode: "Jan 24 2019",
            //appVersion: 6,
            //hwVersion: 1,
            //stackVersion: 1,
            //zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
];
const cct_devices = [
    {
        model: "500.46",
        expected: "500.46",
        comment: "model 500.46 SmartHome Zigbee MaxLED tunable white controller max. 144W / 24V DC",
        mock: {
            modelID: "CCT",
            //manufacturerID: 4509,
            manufacturerName: "Paulmann Licht GmbH",
            ieeeAddr: "0x00158d0000500460",
            //softwareBuildID: "1400-0001",
            dateCode: "20190515",
            //appVersion: 6,
            //hwVersion: 1,
            //stackVersion: 1,
            //zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    {
        model: "503.9?",
        expected: "Paulmann CCT Light",
        comment: "model 503.9? tuneable white",
        mock: {
            modelID: "CCT Light",
            manufacturerID: 4137,
            manufacturerName: "Paulmann lamp",
            ieeeAddr: "0x00158d0000503900",
            softwareBuildID: "00.00.01",
            dateCode: "20190916",
            appVersion: 1,
            hwVersion: 21,
            stackVersion: 1,
            zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    //{
    //    model: "503.91",
    //    expected: "Paulmann CCT Light",
    //    comment: "model 503.91 E27 4.7W 470lm frosted tuneable white 2700K-6500K",
    //    mock: {
    //    }
    //},
    {
        model: "503.92",
        expected: "Paulmann CCT Light",
        comment: "model 503.92 A60 frosted 806lm, tuneable white 2700K-6500K",
        mock: {
            modelID: "CCT Light",
            //manufacturerID: 4137,  // removed, because i have not seen the definition
            manufacturerName: "Paulmann lamp",
            ieeeAddr: "0x00158d0000503920",
            softwareBuildID: "00.00.01",
            dateCode: "20200710",
            appVersion: 1,
            hwVersion: 21,
            stackVersion: 1,
            zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    {
        model: "503.93",
        expected: "Paulmann CCT Light",
        comment: "model 503.93 A60 clear 470lm, tuneable white 2700K-6500K",
        mock: {
            modelID: "CCT Light",
            //manufacturerID: 4137,  // removed, because i have not seen the definition
            manufacturerName: "Paulmann lamp",
            ieeeAddr: "0x00158d0000503930",
            softwareBuildID: "00.00.01",
            dateCode: "20190916",
            appVersion: 1,
            hwVersion: 21,
            stackVersion: 1,
            zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    {
        model: "503.94",
        expected: "Paulmann CCT Light",
        comment: "model 503.94 E27 7W 806lm clear, tuneable white 2700K-6500K",
        mock: {
            modelID: "CCT Light",
            manufacturerID: 4137,
            manufacturerName: "Paulmann lamp",
            ieeeAddr: "0x00158d0000503940",
            softwareBuildID: "00.00.01",
            dateCode: "20200710",
            appVersion: 1,
            hwVersion: 21,
            stackVersion: 1,
            zclVersion: 2,
            endpoints: [{ID: 1}],
        },
    },
    {
        model: "503.95",
        expected: "Paulmann CCT Light",
        comment: "model 503.95 Edison 806lm, tuneable white 2700K-6500K",
        mock: {
            modelID: "CCT Light",
            manufacturerID: 4137,
            manufacturerName: "Paulmann lamp",
            ieeeAddr: "0x00158d0000503950",
            softwareBuildID: "00.00.01",
            dateCode: "20200710",
            appVersion: 1,
            hwVersion: 21,
            stackVersion: 1,
            zclVersion: 2,
            endpoints: [{ID: 1}],
            //endpoints?: {ID?: number; profileID?: number; deviceID?: number; inputClusters?: number[]; outputClusters?: number[]}[];
            //'lightingColorCtrl': {"colorTempPhysicalMax":454,"colorTempPhysicalMin":153}
        },
    },
    //{
    //    model: "503.96",
    //    expected: "Paulmann CCT Light",
    //    comment: "model 503.96 E27 7W 95mm Globe 806lm frosted tuneable white 2700K-6500K",
    //    mock: {
    //    }
    //},
    //{
    //    expected: "Paulmann CCT Light",
    //    comment: "model  tuneable white 2700K-6500K",
    //    mock: {
    //    }
    //},
];

for (const check_device of rgbw_devices) {
    const device = mockDevice(check_device.mock);
    test(`device discovery RGBW: ${check_device.comment}`, async () => {
        const definition = await findByDevice(device);
        if (!definition) throw new Error(`Missing Paulmann definition for ${check_device.model}`);
        expect(definition.model).toBe(check_device.expected);
    });
}

for (const check_device of cct_devices) {
    const device = mockDevice(check_device.mock);
    test(`device discovery CCT: ${check_device.comment}`, async () => {
        const definition = await findByDevice(device);
        if (!definition) throw new Error(`Missing Paulmann definition for ${check_device.model}`);
        expect(definition.model).toBe(check_device.expected);
    });
}
