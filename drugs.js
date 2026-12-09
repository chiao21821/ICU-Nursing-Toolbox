
// =========================
// 藥物資料庫
// Version 1.3 開發測試版
// =========================

const drugs = [

    // =========================
    // 鎮靜藥物
    // =========================

    {
        name: "Dormicum",
        category: "鎮靜藥物 Sedatives",
        mgPerAmp: 15,
        mlPerAmp: 3,

        preparations: [
            {
                type: "",
                ampCount: 6,
                salineMl: 72,
                minDose: 0.03,
                maxDose: 0.25,
                doseUnit: "mg/kg/hr",
                verified: true
            }
        ]
    },

    {
        name: "Propofol",
        category: "鎮靜藥物 Sedatives",
        concentrationMgMl: 10,

        preparations: [
            {
                type: "",
                undiluted: true,
                minDose: 0.5,
                maxDose: 3,
                doseUnit: "mg/kg/hr",
                verified: true
            }
        ]
    },

    {
        name: "Precedex",
        category: "鎮靜藥物 Sedatives",
        mcgPerAmp: 200,
        mlPerAmp: 2,

        preparations: [
            {
                type: "",
                ampCount: 2,
                salineMl: 96,
                minDose: 0.5,
                maxDose: 0.7,
                doseUnit: "mcg/kg/hr",
                verified: true
            }
        ]
    },




    // =========================
    // 止痛藥物
    // =========================

    {
        name: "Morphine",
        category: "止痛藥物 Analgesics",
        concentrationMgMl: 1,

        preparations: [
            {
                type: "",
                undiluted: true,
                minDose: 0.02,
                maxDose: 0.1,
                doseUnit: "mg/kg/hr",
                verified: true
            }
        ]
    },

    {
        name: "Fentanyl",
        category: "止痛藥物 Analgesics",
        mcgPerAmp: 500,
        mlPerAmp: 10,

        preparations: [
            {
                type: "",
                ampCount: 2,
                salineMl: 80,
                minDose: 25,
                maxDose: 100,
                doseUnit: "mcg/hr",
                verified: true
            }
        ]
    },


    // =========================
    // 肌肉鬆弛劑
    // =========================

    {
        name: "Nimbex",
        category: "肌肉鬆弛劑 Neuromuscular Blockers",

        // 暫定規格，待確認
        mgPerAmp: 10,
        mlPerAmp: 5,

        note: "計算公式待確認，暫停數值顯示",

        preparations: [
            {
                type: "",
                ampCount: 10,
                salineMl: 200,
                minDose: 0.5,
                maxDose: 10,
                doseUnit: "mcg/kg/min",
                verified: false
            }
        ]
    },


    // =========================
    // 升壓藥物
    // =========================

    {
        name: "Dopamine",
        category: "升壓藥物 Vasopressors",
        mgPerAmp: 200,
        mlPerAmp: 5,

        note: "泡製濃度待覆核",

        doseSteps: [1, 3, 5, 10, 15, 20],

        effects: [
            {
                range: "低於 5 mcg/kg/min",
                receptor: "D1、D2",
                effect: "腎臟、腸繫膜及冠狀血管擴張"
            },
            {
                range: "5～10 mcg/kg/min",
                receptor: "β1",
                effect: "增加心肌收縮力及心率"
            },
            {
                range: "高於 10 mcg/kg/min",
                receptor: "α1",
                effect: "血管收縮、增加血壓"
            }
        ],

        effectNote:
            "受體作用存在重疊，低劑量不代表具有腎臟保護效果。",


        preparations: [
            {
                type: "淡泡",
                ampCount: 4,
                salineMl: 500,
                minDose: 1,
                maxDose: 20,
                doseUnit: "mcg/kg/min",
                volumeMode: "reference",
                referenceVolumeMl: 500,
                referenceApproved: true
                ,
                verified: true
            },
            {
                type: "濃泡",
                ampCount: 8,
                salineMl: 500,
                minDose: 1,
                maxDose: 20,
                doseUnit: "mcg/kg/min",
                volumeMode: "reference",
                referenceVolumeMl: 500,
                referenceApproved: true,
                verified: true
            }
        ]

    },

    {
        name: "Bosmin",
        category: "升壓藥物 Vasopressors",
        mgPerAmp: 1,
        mlPerAmp: 1,

        note: "泡製濃度及劑量公式待覆核",


        preparations: [
            {
                type: "",
                ampCount: 10,
                salineMl: 100,
                minDose: 0.02,
                maxDose: 0.5,
                doseUnit: "mcg/kg/min",
                volumeMode: "reference",
                referenceVolumeMl: 100,
                referenceApproved: false,
                verified: true
            }
        ]

    },


    // =========================
    // 降壓藥物
    // =========================

    {
        name: "Perdipine",
        category: "降壓藥物 Antihypertensives",
        mgPerAmp: 10,
        mlPerAmp: 10,


        preparations: [
            {
                type: "淡泡",
                ampCount: 5,
                salineMl: 450,
                fixed: true,
                fixedMin: null,
                fixedMax: 75,
                preparationNote: "周邊 IV 速率上限",
                verified: true
            },
            {
                type: "濃泡",
                ampCount: 2,
                salineMl: 80,
                minDose: null,
                maxDose: 6,
                doseUnit: "mcg/kg/min",
                verified: true
            }
        ]

    }

];

// =========================
// 開發測試版本
// 所有藥物資料及劑量均須經院內臨床覆核
// =========================
