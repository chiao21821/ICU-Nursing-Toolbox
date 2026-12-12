
// =========================
// ICU Nursing Toolbox
// Version 1.3 開發測試版
// =========================


// =========================
// 取得網頁元素
// =========================

const weightInput = document.getElementById("weight");
const resetButton = document.getElementById("reset");
const drugList = document.getElementById("drug-list");

const weightWarning =
    document.getElementById("weight-warning");

const warningTitle =
    document.getElementById("weight-warning-title");

const warningMessage =
    document.getElementById("weight-warning-message");

const confirmButton =
    document.getElementById("weight-confirm");


// =========================
// 儲存計算結果元素
// =========================

const resultItems = [];
const doseTableItems = [];


// =========================
// 體重提醒設定
// =========================

const LOW_WEIGHT = 30;
const HIGH_WEIGHT = 150;

let confirmedWeight = null;


// =========================
// 建立網頁元素
// =========================

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


// =========================
// 建立 Min / Max 顯示區域
// =========================

function createResultBox(label) {

    const box = createElement("div", "result");

    const labelElement =
        createElement("span", "result-label", label);

    const valueElement =
        createElement("strong", "result-value", "—");

    const unitElement =
        createElement("span", "result-unit", "mL/hr");

    box.append(
        labelElement,
        valueElement,
        unitElement
    );

    return {
        box: box,
        value: valueElement
    };
}


// =========================
// 建立藥物泡製區域
// =========================

function createPreparation(drug, prep) {

    const preparation =
        createElement("div", "preparation");

    const info =
        createElement("div", "preparation-info");

    if (prep.type) {

        info.appendChild(
            createElement(
                "p",
                "preparation-type",
                prep.type
            )
        );
    }

    info.appendChild(
        createElement(
            "p",
            "mixture",
            getMixture(prep)
        )
    );

    if (prep.fixed === true) {

        info.appendChild(
            createElement(
                "p",
                "drug-note",
                "固定速率"
            )
        );
    }

    // 顯示個別泡製方式的備註

    if (
        typeof prep.preparationNote === "string" &&
        prep.preparationNote.trim() !== ""
    ) {

        const preparationNote = createElement(
            "p",
            "preparation-note",
            prep.preparationNote
        );

        info.appendChild(preparationNote);

    }

    // 未完成覆核提醒
    if (!isPreparationVerified(drug, prep)) {

        info.appendChild(
            createElement(
                "p",
                "verification-note",
                "待臨床覆核"
            )
        );
    }

    const resultGroup =
        createElement("div", "result-group");

    const minResult = createResultBox("Min");
    const maxResult = createResultBox("Max");

    resultGroup.append(
        minResult.box,
        maxResult.box
    );

    preparation.append(
        info,
        resultGroup
    );

    resultItems.push({
        drug: drug,
        preparation: prep,
        minElement: minResult.value,
        maxElement: maxResult.value
    });

    return preparation;
}


// =========================
// 建立劑量速率對照表
// =========================


function createDoseTable(drug) {

    // 01 建立對照表區域

    const section =
        createElement("div", "dose-table-section");

    section.appendChild(
        createElement(
            "h4",
            "dose-table-title",
            "劑量速率對照表"
        )
    );

    // 02 驗證完整對照表設定

    if (!hasValidDoseTableConfiguration(drug)) {

        section.appendChild(
            createElement(
                "p",
                "verification-note",
                "劑量對照表設定異常，暫停顯示。"
            )
        );

        return section;
    }

    // 03 建立表格外層容器

    const wrapper =
        createElement("div", "dose-table-wrapper");

    const table =
        createElement("table", "dose-table");

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    // 04 建立固定順序的表頭

    const headers = [
        "劑量 (mcg/kg/min)",
        "淡泡 (mL/hr)",
        "濃泡 (mL/hr)"
    ];

    headers.forEach(label => {

        const header =
            createElement("th", "", label);

        header.scope = "col";

        headerRow.appendChild(header);

    });

    thead.appendChild(headerRow);

    // 05 建立表格內容及資料列紀錄

    const tbody = document.createElement("tbody");

    const rows = [];

    // 06 逐筆建立劑量資料列

    drug.doseSteps.forEach(dose => {

        const row = document.createElement("tr");

        const doseElement =
            createElement(
                "td",
                "",
                String(dose)
            );

        const diluteElement =
            createElement(
                "td",
                "dose-table-value",
                "—"
            );

        const concentratedElement =
            createElement(
                "td",
                "dose-table-value",
                "—"
            );

        // 07 固定欄位排列順序

        row.append(
            doseElement,
            diluteElement,
            concentratedElement
        );

        tbody.appendChild(row);

        // 08 記錄完整資料列

        rows.push({

            dose: dose,

            doseElement: doseElement,

            diluteElement: diluteElement,

            concentratedElement:
                concentratedElement

        });

    });

    // 09 組合完整表格

    table.append(thead, tbody);

    wrapper.appendChild(table);

    section.appendChild(wrapper);

    // 10 以整張表格為單位記錄

    doseTableItems.push({

        drug: drug,

        tableElement: table,

        rows: rows

    });

    // 11 回傳完整對照表區域

    return section;
}


// =========================
// 檢查劑量對照表 DOM 結構
// =========================

function hasValidDoseTableElements(item) {

    try {

        // 01 檢查基本資料格式

        if (
            !item ||
            typeof item !== "object" ||
            Array.isArray(item)
        ) {
            return false;
        }

        const drug = item.drug;
        const table = item.tableElement;
        const rows = item.rows;


        // 02 檢查完整對照表設定

        if (!hasValidDoseTableConfiguration(drug)) {
            return false;
        }


        // 03 檢查表格元素

        if (
            !(table instanceof HTMLTableElement) ||
            !table.classList.contains("dose-table")
        ) {
            return false;
        }


        // 04 檢查資料列陣列

        if (
            !Array.isArray(rows) ||
            rows.length !== drug.doseSteps.length
        ) {
            return false;
        }


        // 05 檢查表頭及表身

        if (
            !table.tHead ||
            table.tHead.rows.length !== 1 ||
            table.tBodies.length !== 1 ||
            table.tFoot !== null ||
            table.children.length !== 2 ||
            table.children[0] !== table.tHead ||
            table.children[1] !== table.tBodies[0]
        ) {
            return false;
        }

        const headerRow = table.tHead.rows[0];
        const body = table.tBodies[0];


        // 06 檢查固定表頭順序

        const expectedHeaders = [

            "劑量 (mcg/kg/min)",

            "淡泡 (mL/hr)",

            "濃泡 (mL/hr)"

        ];

        if (headerRow.cells.length !== 3) {
            return false;
        }

        for (let i = 0; i < 3; i++) {

            const header = headerRow.cells[i];

            if (
                header.tagName !== "TH" ||
                header.textContent !== expectedHeaders[i] ||
                header.scope !== "col" ||
                header.colSpan !== 1 ||
                header.rowSpan !== 1
            ) {
                return false;
            }

        }


        // 07 檢查實際資料列數量

        if (body.rows.length !== rows.length) {
            return false;
        }


        // 08 建立元素唯一性紀錄

        const usedElements = new Set();


        // 09 逐筆檢查資料列

        for (let i = 0; i < rows.length; i++) {

            const row = rows[i];

            if (
                !row ||
                typeof row !== "object" ||
                Array.isArray(row)
            ) {
                return false;
            }

            if (
                row.dose !== drug.doseSteps[i]
            ) {
                return false;
            }

            const actualRow = body.rows[i];

            if (actualRow.cells.length !== 3) {
                return false;
            }


            // 10 檢查三個儲存格元素

            const cells = [

                row.doseElement,

                row.diluteElement,

                row.concentratedElement

            ];

            for (let j = 0; j < cells.length; j++) {

                const cell = cells[j];

                if (
                    !(cell instanceof HTMLTableCellElement) ||
                    cell.tagName !== "TD"
                ) {
                    return false;
                }


                // 11 檢查元素位置及歸屬

                if (
                    cell !== actualRow.cells[j] ||
                    cell.parentElement !== actualRow ||
                    !table.contains(cell) ||
                    cell.colSpan !== 1 ||
                    cell.rowSpan !== 1
                ) {
                    return false;
                }


                // 12 攔截重複元素

                if (usedElements.has(cell)) {
                    return false;
                }

                usedElements.add(cell);

            }


            // 13 確認劑量顯示內容

            if (
                row.doseElement.textContent !==
                String(row.dose)
            ) {
                return false;
            }


            // 14 確認速率儲存格類別

            if (
                !row.diluteElement.classList.contains(
                    "dose-table-value"
                ) ||
                !row.concentratedElement.classList.contains(
                    "dose-table-value"
                )
            ) {
                return false;
            }

        }


        // 15 確認所有儲存格皆具有唯一性

        if (usedElements.size !== rows.length * 3) {
            return false;
        }


        // 16 所有結構驗證皆通過

        return true;

    } catch (error) {

        // 任何非預期異常皆視為驗證失敗

        return false;

    }

}

// =========================
// 檢查速率顯示格式及數值一致性
// =========================

function isValidRateDisplay(rate, displayText) {

    try {

        // 01 檢查原始速率

        if (!isPositiveNumber(rate)) {
            return false;
        }


        // 02 檢查顯示文字類型

        if (typeof displayText !== "string") {
            return false;
        }


        // 03 攔截空白及無效結果

        if (
            displayText.length === 0 ||
            displayText !== displayText.trim() ||
            displayText === "—"
        ) {
            return false;
        }


        // 04 攔截無法以固定小數格式顯示的數值

        if (rate >= 1e21) {
            return false;
        }


        // 05 建立預期的小數格式

        const expectedText = rate.toFixed(2);


        // 06 處理極小正數

        if (expectedText === "0.00") {

            return displayText === "< 0.01";

        }


        // 07 檢查固定小數格式

        const validFormat =
            /^(0|[1-9][0-9]*)\.[0-9]{2}$/;

        if (!validFormat.test(displayText)) {
            return false;
        }


        // 08 檢查顯示數值有效性

        const displayedRate = Number(displayText);

        if (!isPositiveNumber(displayedRate)) {
            return false;
        }


        // 09 確認原始速率與顯示文字一致

        if (displayText !== expectedText) {
            return false;
        }


        // 10 所有驗證皆通過

        return true;

    } catch (error) {

        // 任何非預期異常皆視為驗證失敗

        return false;

    }

}

// =========================
// 安全清除畫面上的所有速率
// =========================

function clearDisplayedRates(root = drugList) {

    try {

        if (!(root instanceof HTMLElement)) {
            return false;
        }

        // 直接取得畫面上的速率元素
        // 不依賴 resultItems 或 doseTableItems

        const elements = root.querySelectorAll(
            ".result-value, .dose-table-value"
        );

        let success = true;

        // 即使單一元素清除失敗
        // 仍繼續處理其他元素

        elements.forEach(element => {

            try {

                element.textContent = "—";

                if (element.textContent !== "—") {
                    success = false;
                }

            } catch (error) {

                success = false;

            }

        });

        // 再次確認所有已識別的速率欄位

        const remainingElements = root.querySelectorAll(
            ".result-value, .dose-table-value"
        );

        if (
            remainingElements.length !== elements.length
        ) {
            return false;
        }

        for (const element of remainingElements) {

            if (element.textContent !== "—") {
                return false;
            }

        }

        return success;

    } catch (error) {

        return false;

    }

}


// =========================
// 緊急停止藥物結果顯示
// =========================

function activateEmergencyBlock(root = drugList) {

    try {

        if (!(root instanceof HTMLElement)) {
            return false;
        }

        // 優先移除所有可能殘留的結果

        root.replaceChildren();

        // 建立明確的異常提醒

        const warning = document.createElement("p");

        warning.className = "verification-note";

        warning.setAttribute("role", "alert");

        warning.textContent =
            "計算系統發生異常，已停止顯示所有藥物速率。" +
            "請重新整理網頁，勿使用先前的計算結果。";

        root.appendChild(warning);

        return (
            root.children.length === 1 &&
            root.firstElementChild === warning
        );

    } catch (error) {

        // 無法安全移除內容時
        // 嘗試隱藏整個藥物區域

        try {

            if (root instanceof HTMLElement) {

                root.hidden = true;

                root.style.setProperty(
                    "display",
                    "none",
                    "important"
                );

            }

        } catch (hideError) {

            // 保持失敗狀態

        }

        return false;

    }

}


// =========================
// 建立受體作用收合區域
// =========================

function createEffects(drug) {

    const details =
        createElement("details", "drug-effects");

    const summary =
        createElement(
            "summary",
            "effects-summary",
            `${drug.name} 劑量與受體作用`
        );

    details.appendChild(summary);

    const content =
        createElement("div", "effects-content");

    drug.effects.forEach(item => {

        const effectItem =
            createElement("div", "effect-item");

        effectItem.appendChild(
            createElement(
                "strong",
                "effect-range",
                item.range
            )
        );

        effectItem.appendChild(
            createElement(
                "p",
                "effect-description",
                `${item.receptor}：${item.effect}`
            )
        );

        content.appendChild(effectItem);
    });

    if (drug.effectNote) {

        content.appendChild(
            createElement(
                "p",
                "effect-note",
                drug.effectNote
            )
        );
    }

    details.appendChild(content);

    return details;
}


// =========================
// 生成所有藥物卡片
// =========================

function renderDrugs() {

    drugList.innerHTML = "";

    resultItems.length = 0;
    doseTableItems.length = 0;

    let currentCategory = "";

    drugs.forEach(drug => {

        // 建立藥物分類標題
        if (drug.category !== currentCategory) {

            currentCategory = drug.category;

            drugList.appendChild(
                createElement(
                    "h2",
                    "category-title",
                    currentCategory
                )
            );
        }

        // 建立藥物卡片
        const card =
            createElement("article", "drug-card");

        card.appendChild(
            createElement(
                "h3",
                "drug-name",
                drug.name
            )
        );

        card.appendChild(
            createElement(
                "p",
                "drug-specification",
                getSpecification(drug)
            )
        );

        if (drug.note) {

            card.appendChild(
                createElement(
                    "p",
                    "drug-note",
                    drug.note
                )
            );
        }

        // 建立各種泡製方式
        drug.preparations.forEach(prep => {

            card.appendChild(
                createPreparation(drug, prep)
            );
        });

        // 建立劑量對照表
        if (
            Array.isArray(drug.doseSteps) &&
            drug.doseSteps.length > 0
        ) {

            card.appendChild(
                createDoseTable(drug)
            );
        }

        // 建立受體作用說明
        if (
            Array.isArray(drug.effects) &&
            drug.effects.length > 0
        ) {

            card.appendChild(
                createEffects(drug)
            );
        }

        drugList.appendChild(card);
    });

    updateResults();
}


// =========================
// 體重防呆及二次確認
// =========================

function checkWeight() {

    const rawValue = weightInput.value.trim();
    const BW = Number(rawValue);

    weightWarning.hidden = true;
    weightWarning.classList.remove("invalid");

    confirmButton.hidden = true;

    // 無效體重
    if (
        weightInput.validity.badInput ||
        (
            rawValue !== "" &&
            (
                !Number.isFinite(BW) ||
                BW <= 0 ||
                !/^\d+(\.\d+)?$/.test(rawValue)
            )
        )
    ) {

        weightWarning.hidden = false;
        weightWarning.classList.add("invalid");

        warningTitle.textContent =
            "體重輸入異常";

        warningMessage.textContent =
            "請輸入有效的正數體重（kg）。";

        return "invalid";
    }

    // 尚未輸入體重
    if (rawValue === "") {
        return "empty";
    }

    // 低體重或高體重提醒
    if (
        BW < LOW_WEIGHT ||
        BW > HIGH_WEIGHT
    ) {

        weightWarning.hidden = false;

        warningTitle.textContent =
            BW < LOW_WEIGHT
                ? "低體重提醒"
                : "高體重提醒";

        // 已完成二次確認
        if (confirmedWeight === rawValue) {

            warningMessage.textContent =
                `目前輸入體重：${rawValue} kg\n` +
                "已完成體重確認，請留意此體重超出一般輸入區間。";

            return "confirmed";
        }

        // 尚未完成二次確認
        warningMessage.textContent =
            `目前輸入體重：${rawValue} kg\n` +
            "請再次核對病人體重及單位是否正確。";

        confirmButton.hidden = false;

        return "pending";
    }

    return "normal";
}


// =========================
// 更新所有計算結果
// =========================


// =========================
// 緊急攔截狀態
// =========================

let calculationEmergencyBlocked = false;


// =========================
// 驗證正式藥物顯示區域
// =========================

function hasValidResultLayout() {

    try {

        if (
            !(drugList instanceof HTMLElement) ||
            !drugList.isConnected ||
            document.getElementById("drug-list") !== drugList
        ) {
            return false;
        }

        const cards = Array.from(
            drugList.querySelectorAll(".drug-card")
        );

        if (cards.length !== drugs.length) {
            return false;
        }

        const usedElements = new Set();

        let resultIndex = 0;
        let tableIndex = 0;

        for (let i = 0; i < drugs.length; i++) {

            const drug = drugs[i];
            const card = cards[i];

            const names =
                card.querySelectorAll(".drug-name");

            if (
                names.length !== 1 ||
                names[0].textContent !== drug.name
            ) {
                return false;
            }

            // 驗證藥品規格顯示文字

            const specifications =
                card.querySelectorAll(".drug-specification");

            if (
                specifications.length !== 1 ||
                specifications[0].textContent !==
                getSpecification(drug)
            ) {
                return false;
            }

            const preparations = Array.from(
                card.querySelectorAll(".preparation")
            );

            if (
                preparations.length !==
                drug.preparations.length
            ) {
                return false;
            }

            for (
                let j = 0;
                j < drug.preparations.length;
                j++
            ) {

                const prep = drug.preparations[j];

                const container = preparations[j];

                const item = resultItems[resultIndex++];

                if (
                    !item ||
                    item.drug !== drug ||
                    item.preparation !== prep
                ) {
                    return false;
                }

                const mixtures =
                    container.querySelectorAll(".mixture");

                if (
                    mixtures.length !== 1 ||
                    mixtures[0].textContent !==
                    getMixture(prep)
                ) {
                    return false;
                }

                const types =
                    container.querySelectorAll(
                        ".preparation-type"
                    );

                if (prep.type) {

                    if (
                        types.length !== 1 ||
                        types[0].textContent !== prep.type
                    ) {
                        return false;
                    }

                } else if (types.length !== 0) {

                    return false;

                }

                // 驗證個別泡製方式的備註

                const preparationNotes =
                    container.querySelectorAll(".preparation-note");

                const expectsNote =
                    typeof prep.preparationNote === "string" &&
                    prep.preparationNote.trim() !== "";

                if (expectsNote) {

                    if (
                        preparationNotes.length !== 1 ||
                        preparationNotes[0].textContent !==
                        prep.preparationNote
                    ) {
                        return false;
                    }

                } else if (preparationNotes.length !== 0) {

                    return false;

                }

                const groups =
                    container.querySelectorAll(".result-group");

                if (groups.length !== 1) {
                    return false;
                }

                const boxes = groups[0].children;

                if (boxes.length !== 2) {
                    return false;
                }

                const expectedLabels = ["Min", "Max"];

                const expectedValues = [
                    item.minElement,
                    item.maxElement
                ];

                for (let k = 0; k < 2; k++) {

                    const box = boxes[k];

                    if (!box.classList.contains("result")) {
                        return false;
                    }

                    const labels =
                        box.querySelectorAll(".result-label");

                    const values =
                        box.querySelectorAll(".result-value");

                    const units =
                        box.querySelectorAll(".result-unit");

                    if (
                        labels.length !== 1 ||
                        values.length !== 1 ||
                        units.length !== 1
                    ) {
                        return false;
                    }

                    if (
                        labels[0].textContent !==
                        expectedLabels[k] ||

                        units[0].textContent !== "mL/hr" ||

                        values[0] !== expectedValues[k] ||

                        !values[0].isConnected ||

                        usedElements.has(values[0])
                    ) {
                        return false;
                    }

                    usedElements.add(values[0]);

                }

            }

            const tables =
                card.querySelectorAll(".dose-table");

            const expectsTable =
                Array.isArray(drug.doseSteps) &&
                drug.doseSteps.length > 0;

            if (expectsTable) {

                const item = doseTableItems[tableIndex++];

                if (
                    tables.length !== 1 ||
                    !item ||
                    item.drug !== drug ||
                    item.tableElement !== tables[0] ||
                    !tables[0].isConnected ||
                    !hasValidDoseTableElements(item)
                ) {
                    return false;
                }

                for (const row of item.rows) {

                    const elements = [
                        row.diluteElement,
                        row.concentratedElement
                    ];

                    for (const element of elements) {

                        if (
                            !element.isConnected ||
                            usedElements.has(element)
                        ) {
                            return false;
                        }

                        usedElements.add(element);

                    }

                }

            } else if (tables.length !== 0) {

                return false;

            }

        }

        if (
            resultIndex !== resultItems.length ||
            tableIndex !== doseTableItems.length
        ) {
            return false;
        }

        const displayedElements = drugList.querySelectorAll(
            ".result-value, .dose-table-value"
        );

        if (
            displayedElements.length !== usedElements.size
        ) {
            return false;
        }

        for (const element of displayedElements) {

            if (!usedElements.has(element)) {
                return false;
            }

        }

        return true;

    } catch (error) {

        return false;

    }

}


// =========================
// 更新所有計算結果
// Version 1.3 安全整合
// =========================

function updateResults() {
    // 開發階段簡化版：只計算並顯示，不做緊急攔截

    const BW = Number(weightInput.value);
    const weightStatus = checkWeight();

    // 體重無效或待確認時不計算
    if (weightStatus === "invalid" || weightStatus === "pending") {
        return;
    }

    // 先把所有結果清成 —
    clearDisplayedRates();

    // 計算 Min / Max
    for (const item of resultItems) {
        const drug = item.drug;
        const prep = item.preparation;

        // 只擋 verified !== true 的藥物（Nimbex）
        if (!isPreparationVerified(drug, prep)) {
            continue;
        }

        // 需要體重但還沒輸入時跳過
        if (
            weightStatus === "empty" &&
            requiresWeight(prep.doseUnit)
        ) {
            continue;
        }

        const result = calculateDoseRange(drug, prep, BW);

        if (result) {
            if (result.min != null) {
                item.minElement.textContent = formatRate(result.min);
            }
            if (result.max != null) {
                item.maxElement.textContent = formatRate(result.max);
            }
        }
    }

    // 計算劑量對照表（有體重時）
    if (weightStatus === "normal" || weightStatus === "confirmed") {
        for (const item of doseTableItems) {
            const drug = item.drug;

            // 只要有任一泡製方式未 verified 就跳過整張表
            if (!drug.preparations.every(prep => isPreparationVerified(drug, prep))) {
                continue;
            }

            const results = calculateDoseTable(drug, BW);

            if (Array.isArray(results) && results.length === item.rows.length) {
                for (let i = 0; i < results.length; i++) {
                    const row = item.rows[i];
                    const res = results[i];

                    if (res && isPositiveNumber(res.diluteRate)) {
                        row.diluteElement.textContent = formatRate(res.diluteRate);
                    }
                    if (res && isPositiveNumber(res.concentratedRate)) {
                        row.concentratedElement.textContent = formatRate(res.concentratedRate);
                    }
                }
            }
        }
    }
}



// =========================
// 體重輸入事件
// =========================

weightInput.addEventListener("input", () => {

    confirmedWeight = null;

    updateResults();
});


// =========================
// 體重二次確認事件
// =========================

confirmButton.addEventListener("click", () => {

    if (checkWeight() !== "pending") {
        return;
    }

    confirmedWeight = weightInput.value.trim();

    updateResults();
});


// =========================
// 清除按鈕事件
// =========================

resetButton.addEventListener("click", () => {

    weightInput.value = "";

    confirmedWeight = null;

    updateResults();

    weightInput.focus();
});


// =========================
// 初始化網頁
// =========================

renderDrugs();
// =========================
// Version 1.5.0 藥物即時搜尋
// =========================

const drugSearchInput =
    document.getElementById("drug-search");

const searchClearButton =
    document.getElementById("search-clear");

const searchCount =
    document.getElementById("search-count");

const searchEmpty =
    document.getElementById("search-empty");


// 即時篩選藥物

function filterDrugs() {

    const keyword =
        drugSearchInput.value.trim().toLowerCase();

    const cards =
        drugList.querySelectorAll(".drug-card");

    const categoryTitles =
        drugList.querySelectorAll(".category-title");

    let visibleCount = 0;

    // 依照藥物名稱篩選卡片

    cards.forEach(card => {

        const drugName =
            card.querySelector(".drug-name")
                .textContent.toLowerCase();

        const matched =
            drugName.includes(keyword);

        card.hidden = !matched;

        if (matched) {
            visibleCount++;
        }

    });

    // 隱藏沒有符合結果的分類標題

    categoryTitles.forEach(title => {

        let nextElement = title.nextElementSibling;

        let hasVisibleDrug = false;

        while (
            nextElement &&
            !nextElement.classList.contains("category-title")
        ) {

            if (
                nextElement.classList.contains("drug-card") &&
                !nextElement.hidden
            ) {
                hasVisibleDrug = true;
            }

            nextElement = nextElement.nextElementSibling;

        }

        title.hidden = !hasVisibleDrug;

    });

    // 更新搜尋結果數量

    searchCount.textContent =
        `符合搜尋結果：${visibleCount} 種藥物`;

    // 無搜尋結果時顯示提示

    searchEmpty.hidden =
        cards.length === 0 || visibleCount !== 0;

    // 控制清除按鈕

    searchClearButton.hidden =
        drugSearchInput.value === "";

}


// 即時搜尋事件

drugSearchInput.addEventListener("input", filterDrugs);


// 清除搜尋事件

searchClearButton.addEventListener("click", () => {

    drugSearchInput.value = "";

    filterDrugs();

    drugSearchInput.focus();

});


// 初始化搜尋結果

filterDrugs();

// =========================
// 開發測試版本
// 尚未完成臨床驗證
// 不可作為實際給藥依據
// =========================
