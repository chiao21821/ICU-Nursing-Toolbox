
const drugs = [
    {
        name: "Dormicum",
        category: "鎮靜藥物 Sedatives",
        specification: "15 mg / 3 mL / amp",
        preparations: [
            {
                type: "",
                mixture: "6 amp + N/S 72 mL",
                calculate: (BW) => BW * 0.25
            }
        ]
    },
    {
        name: "Propofol",
        category: "鎮靜藥物 Sedatives",
        specification: "10 mg / mL",
        preparations: [
            {
                type: "",
                mixture: "不稀釋，直接 Pump",
                calculate: (BW) => BW * 0.3
            }
        ]
    },
    {
        name: "Dopamine",
        category: "升壓藥物 Vasopressors",
        specification: "200 mg / 5 mL / amp",
        note: "Max dose：20 mcg/kg/min",
        preparations: [
            {
                type: "淡泡",
                mixture: "4 amp + N/S 500 mL",
                // 單位提供的原始公式，濃度待覆核
                calculate: (BW) =>
                    20 / ((4 * 200 * 1000) / (BW * 500 * 60))
            },
            {
                type: "濃泡",
                mixture: "8 amp + N/S 500 mL",
                // 單位提供的原始公式，濃度待覆核
                calculate: (BW) =>
                    20 / ((8 * 200 * 1000) / (BW * 500 * 60))
            }
        ]
    },
    {
        name: "Perdipine",
        category: "降壓藥物 Antihypertensives",
        specification: "10 mg / 10 mL / amp",
        preparations: [
            {
                type: "淡泡",
                mixture: "5 amp + N/S 450 mL",
                fixed: true,
                calculate: () => 75
            },
            {
                type: "濃泡",
                mixture: "2 amp + N/S 80 mL",
                calculate: (BW) =>
                    ((6 * BW * 60) / 1000) / 0.2
            }
        ]
    }
];

// 開發測試版本
// 所有公式均須經院內臨床覆核後才能正式使用
