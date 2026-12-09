
// =========================
// 通用計算引擎
// Version 1.3 開發測試版
// =========================


// =========================
// 數值檢查
// =========================

function isPositiveNumber(value) {
    return Number.isFinite(value) && value > 0;
}


// =========================
// 每支藥物含量（統一轉為 mg）
// =========================

function getMgPerAmp(drug) {

    if (isPositiveNumber(drug.mgPerAmp)) {
        return drug.mgPerAmp;
    }

    if (isPositiveNumber(drug.mcgPerAmp)) {
        return drug.mcgPerAmp / 1000;
    }

    return null;
}


// =========================
// 自動生成藥品規格
// =========================

function getSpecification(drug) {

    if (isPositiveNumber(drug.concentrationMgMl)) {
        return `${drug.concentrationMgMl} mg / mL`;
    }

    if (
        isPositiveNumber(drug.mgPerAmp) &&
        isPositiveNumber(drug.mlPerAmp)
    ) {
        return `${drug.mgPerAmp} mg / ${drug.mlPerAmp} mL / amp`;
    }

    if (
        isPositiveNumber(drug.mcgPerAmp) &&
        isPositiveNumber(drug.mlPerAmp)
    ) {
        return `${drug.mcgPerAmp} mcg / ${drug.mlPerAmp} mL / amp`;
    }

    return "藥品規格待確認";
}


// =========================
// 自動生成泡製方式
// =========================

function getMixture(prep) {

    if (prep.undiluted === true) {
        return "不稀釋，直接 Pump";
    }

    if (
        isPositiveNumber(prep.ampCount) &&
        Number.isInteger(prep.ampCount) &&
        Number.isFinite(prep.salineMl) &&
        prep.salineMl >= 0
    ) {
        return `${prep.ampCount} amp + N/S ${prep.salineMl} mL`;
    }

    return "泡製方式待確認";
}


// =========================
// 計算藥物總量（mg）
// =========================

function getTotalDrugMg(drug, prep) {

    const mgPerAmp = getMgPerAmp(drug);

    if (
        !isPositiveNumber(mgPerAmp) ||
        !isPositiveNumber(prep.ampCount) ||
        !Number.isInteger(prep.ampCount)
    ) {
        return null;
    }

    const total = mgPerAmp * prep.ampCount;

    return isPositiveNumber(total) ? total : null;
}


// =========================
// 計算理論總體積（mL）
// =========================

function getTotalVolumeMl(drug, prep) {

    if (
        !isPositiveNumber(drug.mlPerAmp) ||
        !isPositiveNumber(prep.ampCount) ||
        !Number.isInteger(prep.ampCount) ||
        !Number.isFinite(prep.salineMl) ||
        prep.salineMl < 0
    ) {
        return null;
    }

    const drugVolume =
        drug.mlPerAmp * prep.ampCount;

    const totalVolume =
        drugVolume + prep.salineMl;

    return isPositiveNumber(totalVolume)
        ? totalVolume
        : null;
}


// =======================
// 取得公式計算基準體積 (mL)
// =======================

function getCalculationVolumeMl(drug, prep) {
    const mode = prep.volumeMode ?? "actual";

    if (mode === "actual") {
        return getTotalVolumeMl(drug, prep);
    }

    if (mode === "reference") {
        if (!isPositiveNumber(prep.referenceVolumeMl)) {
            return null;
        }

        return prep.referenceVolumeMl;
    }

    return null;
}



// =========================
// 計算理論濃度（mg/mL）
// =========================

function getConcentrationMgMl(drug, prep) {

    if (prep.undiluted === true) {

        if (isPositiveNumber(drug.concentrationMgMl)) {
            return drug.concentrationMgMl;
        }

        return null;
    }

    const totalMg =
        getTotalDrugMg(drug, prep);

    const totalMl =
        getTotalVolumeMl(drug, prep);

    if (
        !isPositiveNumber(totalMg) ||
        !isPositiveNumber(totalMl)
    ) {
        return null;
    }

    const concentration = totalMg / totalMl;

    return isPositiveNumber(concentration)
        ? concentration
        : null;
}


// =========================
// 計算理論濃度（mcg/mL）
// =========================

function getConcentrationMcgMl(drug, prep) {

    const concentration =
        getConcentrationMgMl(drug, prep);

    if (!isPositiveNumber(concentration)) {
        return null;
    }

    const result = concentration * 1000;

    return isPositiveNumber(result)
        ? result
        : null;
}

// =========================
// 計算公式基準濃度（mg/mL）
// 僅供開發及資料覆核
// =========================

function getCalculationConcentrationMgMl(drug, prep) {
    // 開發階段：盡量算出濃度
    if (prep.undiluted === true) {
        return isPositiveNumber(drug.concentrationMgMl)
            ? drug.concentrationMgMl
            : null;
    }

    const totalMg = getTotalDrugMg(drug, prep);
    const calcVolume = getCalculationVolumeMl(drug, prep);

    if (!isPositiveNumber(totalMg) || !isPositiveNumber(calcVolume)) {
        return null;
    }

    const concentration = totalMg / calcVolume;
    return isPositiveNumber(concentration) ? concentration : null;
}


// =========================
// 計算公式基準濃度（mcg/mL）
// 僅供開發及資料覆核
// =========================

function getCalculationConcentrationMcgMl(drug, prep) {

    const concentration =
        getCalculationConcentrationMgMl(drug, prep);

    if (!isPositiveNumber(concentration)) {
        return null;
    }

    const result = concentration * 1000;

    return isPositiveNumber(result)
        ? result
        : null;
}




// =========================
// 開發測試版本
// 理論濃度不等於已覆核臨床濃度
// 不可直接作為給藥依據
// =========================


// =========================
// 判斷劑量是否需要體重
// =========================

function requiresWeight(doseUnit) {

    return [
        "mg/kg/hr",
        "mcg/kg/hr",
        "mg/kg/min",
        "mcg/kg/min"
    ].includes(doseUnit);
}


// =========================
// 統一轉換劑量為 mg/hr
// =========================

function convertDoseToMgHr(dose, doseUnit, BW) {

    if (!isPositiveNumber(dose)) {
        return null;
    }

    if (
        requiresWeight(doseUnit) &&
        !isPositiveNumber(BW)
    ) {
        return null;
    }

    let result;

    switch (doseUnit) {

        case "mg/kg/hr":
            result = dose * BW;
            break;

        case "mcg/kg/hr":
            result = dose * BW / 1000;
            break;

        case "mg/kg/min":
            result = dose * BW * 60;
            break;

        case "mcg/kg/min":
            result = dose * BW * 60 / 1000;
            break;

        case "mg/hr":
            result = dose;
            break;

        case "mcg/hr":
            result = dose / 1000;
            break;

        default:
            return null;
    }

    return isPositiveNumber(result)
        ? result
        : null;
}


// =========================
// 檢查藥品規格與泡製資料
// =========================

function hasValidDrugSpecification(drug, prep) {

    if (
        !drug ||
        typeof drug !== "object" ||
        !prep ||
        typeof prep !== "object"
    ) {
        return false;
    }

    // 拒絕無效的不稀釋設定
    if (
        prep.undiluted !== undefined &&
        typeof prep.undiluted !== "boolean"
    ) {
        return false;
    }

    const hasMg =
        drug.mgPerAmp !== undefined;

    const hasMcg =
        drug.mcgPerAmp !== undefined;

    const hasMl =
        drug.mlPerAmp !== undefined;

    const hasConcentration =
        drug.concentrationMgMl !== undefined;

    // 不稀釋藥物
    if (prep.undiluted === true) {

        // 不允許混用不同規格設定
        if (hasMg || hasMcg || hasMl) {
            return false;
        }

        // 不應存在稀釋相關欄位
        if (
            prep.ampCount !== undefined ||
            prep.salineMl !== undefined
        ) {
            return false;
        }

        return isPositiveNumber(
            drug.concentrationMgMl
        );
    }

    // 稀釋藥物不得混用原液濃度設定
    if (hasConcentration) {
        return false;
    }

    // mg 與 mcg 含量必須擇一設定
    if (hasMg === hasMcg) {
        return false;
    }

    if (
        hasMg &&
        !isPositiveNumber(drug.mgPerAmp)
    ) {
        return false;
    }

    if (
        hasMcg &&
        !isPositiveNumber(drug.mcgPerAmp)
    ) {
        return false;
    }

    // 每支藥液容量必須有效
    if (!isPositiveNumber(drug.mlPerAmp)) {
        return false;
    }

    // 確認總藥量及理論總體積
    const totalMg =
        getTotalDrugMg(drug, prep);

    const totalMl =
        getTotalVolumeMl(drug, prep);

    return (
        isPositiveNumber(totalMg) &&
        isPositiveNumber(totalMl)
    );
}



// =========================
// 檢查劑量單位
// =========================

function isValidDoseUnit(doseUnit) {

    return [
        "mg/kg/hr",
        "mcg/kg/hr",
        "mg/kg/min",
        "mcg/kg/min",
        "mg/hr",
        "mcg/hr"
    ].includes(doseUnit);
}


// =========================
// 檢查數值範圍
// =========================

function hasValidRange(min, max) {

    const hasMin =
        min !== null && min !== undefined;

    const hasMax =
        max !== null && max !== undefined;

    // 至少必須有一個有效數值
    if (!hasMin && !hasMax) {
        return false;
    }

    // 有設定的數值必須有效
    if (hasMin && !isPositiveNumber(min)) {
        return false;
    }

    if (hasMax && !isPositiveNumber(max)) {
        return false;
    }

    // 最小值不得大於最大值
    if (hasMin && hasMax && min > max) {
        return false;
    }

    return true;
}


// =========================
// 檢查劑量及固定速率資料
// =========================

function hasValidDoseConfiguration(prep) {

    if (
        !prep ||
        typeof prep !== "object" ||
        Array.isArray(prep)
    ) {
        return false;
    }

    // 拒絕無效的 fixed 設定
    if (
        prep.fixed !== undefined &&
        typeof prep.fixed !== "boolean"
    ) {
        return false;
    }

    // 固定速率模式
    if (prep.fixed === true) {

        // 不允許混入劑量計算欄位
        if (
            prep.minDose !== undefined ||
            prep.maxDose !== undefined ||
            prep.doseUnit !== undefined
        ) {
            return false;
        }

        return hasValidRange(
            prep.fixedMin,
            prep.fixedMax
        );
    }

    // 劑量計算模式不得混入固定速率
    if (
        prep.fixedMin !== undefined ||
        prep.fixedMax !== undefined
    ) {
        return false;
    }

    // 確認劑量單位有效
    if (!isValidDoseUnit(prep.doseUnit)) {
        return false;
    }

    // 確認劑量範圍有效
    return hasValidRange(
        prep.minDose,
        prep.maxDose
    );
}



// =========================
// 檢查體積模式及設定
// =========================

function hasValidVolumeConfiguration(drug, prep) {

    if (
        !drug ||
        typeof drug !== "object" ||
        Array.isArray(drug) ||
        !prep ||
        typeof prep !== "object" ||
        Array.isArray(prep)
    ) {
        return false;
    }

    if (!hasValidDrugSpecification(drug, prep)) {
        return false;
    }

    // 只有未設定時才使用預設模式
    const mode =
        prep.volumeMode === undefined
            ? "actual"
            : prep.volumeMode;

    // 拒絕未知模式
    if (
        mode !== "actual" &&
        mode !== "reference"
    ) {
        return false;
    }

    // 覆核欄位必須為布林值
    if (
        prep.referenceApproved !== undefined &&
        typeof prep.referenceApproved !== "boolean"
    ) {
        return false;
    }

    // 不稀釋藥物不得指定計算體積
    if (prep.undiluted === true) {

        return (
            mode === "actual" &&
            prep.referenceVolumeMl === undefined &&
            prep.referenceApproved !== true
        );
    }

    const actualVolume =
        getTotalVolumeMl(drug, prep);

    if (!isPositiveNumber(actualVolume)) {
        return false;
    }

    // 一般體積模式
    if (mode === "actual") {

        if (prep.referenceApproved === true) {
            return false;
        }

        if (
            prep.referenceVolumeMl !== undefined &&
            prep.referenceVolumeMl !== actualVolume
        ) {
            return false;
        }

        return true;
    }

    // 固定速率不使用指定體積計算
    if (prep.fixed === true) {
        return false;
    }

    // 指定體積模式
    return isPositiveNumber(
        prep.referenceVolumeMl
    );
}


// =========================
// 檢查指定體積覆核狀態
// =========================

function isReferenceVolumeApproved(drug, prep) {

    if (!hasValidVolumeConfiguration(drug, prep)) {
        return false;
    }

    const mode =
        prep.volumeMode === undefined
            ? "actual"
            : prep.volumeMode;

    // 一般模式不需要額外的指定體積覆核
    if (mode === "actual") {
        return true;
    }

    // 指定體積必須有明確覆核標記
    return prep.referenceApproved === true;
}



// =========================
// 檢查是否完成臨床覆核
// =========================


function isPreparationVerified(drug, prep) {
    if (
        !drug || typeof drug !== "object" || Array.isArray(drug) ||
        !prep || typeof prep !== "object" || Array.isArray(prep)
    ) {
        return false;
    }

    if (prep.verified !== true) {
        return false;
    }

    return true;
}



// =========================
// 檢查傳入劑量是否符合設定範圍
// =========================

function isDoseWithinRange(prep, dose) {

    // 確認原始劑量設定有效
    if (!hasValidDoseConfiguration(prep)) {
        return false;
    }

    // 固定速率不適用劑量範圍計算
    if (prep.fixed === true) {
        return false;
    }

    // 傳入劑量必須為有效正數
    if (!isPositiveNumber(dose)) {
        return false;
    }

    // 確認是否具有最低劑量
    const hasMin =
        prep.minDose !== null &&
        prep.minDose !== undefined;

    // 確認是否具有最高劑量
    const hasMax =
        prep.maxDose !== null &&
        prep.maxDose !== undefined;

    // 不得低於已設定的最低劑量
    if (hasMin && dose < prep.minDose) {
        return false;
    }

    // 不得高於已設定的最高劑量
    if (hasMax && dose > prep.maxDose) {
        return false;
    }

    return true;
}


// =========================
// 檢查劑量對照表陣列
// =========================

function hasValidDoseSteps(doseSteps) {

    // 01 必須為有效陣列
    if (!Array.isArray(doseSteps)) {
        return false;
    }

    // 02 至少必須具有一筆劑量
    if (doseSteps.length === 0) {
        return false;
    }

    // 03 逐筆檢查劑量資料
    for (let i = 0; i < doseSteps.length; i++) {

        // 不允許陣列存在空洞
        if (
            !Object.prototype.hasOwnProperty.call(
                doseSteps,
                i
            )
        ) {
            return false;
        }

        const dose = doseSteps[i];

        // 劑量必須為有效正數
        if (!isPositiveNumber(dose)) {
            return false;
        }

        // 04 劑量必須嚴格遞增
        // 同時攔截重複及順序錯誤
        if (
            i > 0 &&
            dose <= doseSteps[i - 1]
        ) {
            return false;
        }
    }

    // 05 所有資料皆通過驗證
    return true;
}

// =========================
// 檢查劑量對照表完整設定
// =========================

function hasValidDoseTableConfiguration(drug) {

    // 01 檢查基本資料格式
    if (
        !drug ||
        typeof drug !== "object" ||
        Array.isArray(drug)
    ) {
        return false;
    }

    // 02 檢查劑量陣列
    if (!hasValidDoseSteps(drug.doseSteps)) {
        return false;
    }

    // 03 必須具有兩種泡製方式
    if (
        !Array.isArray(drug.preparations) ||
        drug.preparations.length !== 2
    ) {
        return false;
    }

    // 04 記錄已出現的泡製類型
    const preparationTypes = new Set();

    // 05 逐一檢查泡製設定
    for (const prep of drug.preparations) {

        // 泡製資料必須為有效物件
        if (
            !prep ||
            typeof prep !== "object" ||
            Array.isArray(prep)
        ) {
            return false;
        }

        // 只允許淡泡及濃泡
        if (
            prep.type !== "淡泡" &&
            prep.type !== "濃泡"
        ) {
            return false;
        }

        // 不允許重複的泡製類型
        if (preparationTypes.has(prep.type)) {
            return false;
        }

        preparationTypes.add(prep.type);

        // 06 檢查藥品規格及泡製資料
        if (!hasValidDrugSpecification(drug, prep)) {
            return false;
        }

        // 淡泡及濃泡必須為稀釋模式
        if (prep.undiluted === true) {
            return false;
        }

        // 07 檢查體積模式及設定
        if (!hasValidVolumeConfiguration(drug, prep)) {
            return false;
        }

        // 08 檢查劑量設定
        if (!hasValidDoseConfiguration(prep)) {
            return false;
        }

        // 固定速率不適用劑量對照表
        if (prep.fixed === true) {
            return false;
        }

        // 09 劑量單位必須與表頭一致
        if (prep.doseUnit !== "mcg/kg/min") {
            return false;
        }

        // 10 對照表必須具有完整劑量上下限
        if (
            !isPositiveNumber(prep.minDose) ||
            !isPositiveNumber(prep.maxDose)
        ) {
            return false;
        }

        // 11 檢查所有劑量是否符合設定範圍
        for (const dose of drug.doseSteps) {

            if (!isDoseWithinRange(prep, dose)) {
                return false;
            }
        }
    }

    // 12 確認淡泡與濃泡皆存在
    if (
        !preparationTypes.has("淡泡") ||
        !preparationTypes.has("濃泡")
    ) {
        return false;
    }

    // 13 所有資料設定皆通過驗證
    // 不代表已完成臨床覆核
    return true;
}


// =========================
// 通用輸注速率計算
// =========================


function calculateInfusionRate(drug, prep, dose, BW) {
    // 開發階段：只擋 Nimbex（verified !== true）
    if (!isPreparationVerified(drug, prep)) {
        return null;
    }

    // 固定速率不進入劑量計算
    if (prep.fixed === true) {
        return null;
    }

    const doseMgHr = convertDoseToMgHr(dose, prep.doseUnit, BW);
    const concentration = getCalculationConcentrationMgMl(drug, prep);

    if (!isPositiveNumber(doseMgHr) || !isPositiveNumber(concentration)) {
        return null;
    }

    const rate = doseMgHr / concentration;
    return isPositiveNumber(rate) ? rate : null;
}



// =========================
// 取得 Min / Max 輸注速率
// =========================


function calculateDoseRange(drug, prep, BW) {
    const emptyResult = { min: null, max: null };

    if (!isPreparationVerified(drug, prep)) {
        return emptyResult;
    }

    // 固定速率
    if (prep.fixed === true) {
        return {
            min: prep.fixedMin ?? null,
            max: prep.fixedMax ?? null
        };
    }

    const hasMin = prep.minDose != null;
    const hasMax = prep.maxDose != null;

    if (!hasMin && !hasMax) return emptyResult;

    if (requiresWeight(prep.doseUnit) && !isPositiveNumber(BW)) {
        return emptyResult;
    }

    let min = null;
    let max = null;

    if (hasMin) {
        min = calculateInfusionRate(drug, prep, prep.minDose, BW);
    }
    if (hasMax) {
        max = calculateInfusionRate(drug, prep, prep.maxDose, BW);
    }

    return { min, max };
}


// =========================
// 計算完整劑量速率對照表
// =========================

function calculateDoseTable(drug, BW) {

    // 01 檢查完整對照表設定
    if (!hasValidDoseTableConfiguration(drug)) {
        return null;
    }

    // 02 檢查體重是否有效
    if (!isPositiveNumber(BW)) {
        return null;
    }

    // 03 依照泡製類型取得資料
    // 不依賴 preparations 的排列順序

    const dilutePrep =
        drug.preparations.find(
            prep => prep.type === "淡泡"
        );

    const concentratedPrep =
        drug.preparations.find(
            prep => prep.type === "濃泡"
        );

    // 確認兩種泡製方式皆存在
    if (!dilutePrep || !concentratedPrep) {
        return null;
    }

    // 04 兩種泡製方式皆須通過安全放行
    if (
        !isPreparationVerified(drug, dilutePrep) ||
        !isPreparationVerified(drug, concentratedPrep)
    ) {
        return null;
    }

    // 05 取得公式基準濃度

    const diluteConcentration =
        getCalculationConcentrationMgMl(
            drug,
            dilutePrep
        );

    const concentratedConcentration =
        getCalculationConcentrationMgMl(
            drug,
            concentratedPrep
        );

    // 06 確認兩種濃度皆有效
    if (
        !isPositiveNumber(diluteConcentration) ||
        !isPositiveNumber(concentratedConcentration)
    ) {
        return null;
    }

    // 07 濃泡濃度必須高於淡泡
    if (
        concentratedConcentration <=
        diluteConcentration
    ) {
        return null;
    }

    // 08 建立暫存結果
    const rows = [];

    // 09 逐筆計算所有劑量
    for (const dose of drug.doseSteps) {

        const diluteRate =
            calculateInfusionRate(
                drug,
                dilutePrep,
                dose,
                BW
            );

        const concentratedRate =
            calculateInfusionRate(
                drug,
                concentratedPrep,
                dose,
                BW
            );

        // 10 任一速率無效
        // 攔截整張對照表
        if (
            !isPositiveNumber(diluteRate) ||
            !isPositiveNumber(concentratedRate)
        ) {
            return null;
        }

        // 11 相同劑量下
        // 濃泡速率必須低於淡泡
        if (concentratedRate >= diluteRate) {
            return null;
        }

        // 12 檢查速率排列順序
        // 劑量增加時，兩組速率皆須增加
        if (rows.length > 0) {

            const previousRow =
                rows[rows.length - 1];

            if (
                diluteRate <= previousRow.diluteRate ||
                concentratedRate <=
                previousRow.concentratedRate
            ) {
                return null;
            }
        }

        // 13 將完整有效結果加入暫存陣列
        rows.push({

            dose: dose,

            diluteRate: diluteRate,

            concentratedRate: concentratedRate

        });
    }

    // 14 確認結果筆數完整
    if (rows.length !== drug.doseSteps.length) {
        return null;
    }

    // 15 全部通過後才回傳完整結果
    return rows;
}


// =========================
// 格式化輸注速率
// =========================

function formatRate(rate) {

    if (!isPositiveNumber(rate)) {
        return "—";
    }

    // 避免極小正數被四捨五入顯示為零
    if (rate.toFixed(2) === "0.00") {
        return "< 0.01";
    }

    return rate.toFixed(2);
}


// =========================
// 開發測試版本
// 尚未完成臨床驗證
// 不可作為實際給藥依據
// =========================
