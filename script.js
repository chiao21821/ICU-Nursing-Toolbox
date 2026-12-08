// =========================
// 取得網頁元件
// =========================

const weightInput = document.getElementById("weight");
const resetButton = document.getElementById("reset");
const drugList = document.getElementById("drug-list");

const resultItems = [];


// =========================
// 建立藥物卡片
// =========================

function renderDrugs() {

    drugList.innerHTML = "";
    resultItems.length = 0;

    let currentCategory = "";

    drugs.forEach((drug) => {

        // 建立藥物分類標題

        if (drug.category !== currentCategory) {

            currentCategory = drug.category;

            const categoryTitle = document.createElement("h2");

            categoryTitle.className = "category-title";
            categoryTitle.textContent = currentCategory;

            drugList.appendChild(categoryTitle);
        }


        // 建立藥物卡片

        const card = document.createElement("article");

        card.className = "drug-card";

        card.innerHTML = `
            <h3 class="drug-name">
                ${drug.name}
            </h3>

            <p class="drug-specification">
                ${drug.specification}
            </p>

            ${drug.note ? `
                <p class="drug-note">
                    ${drug.note}
                </p>
            ` : ""}
        `;


        // 建立各種泡製方式

        drug.preparations.forEach((prep) => {

            const preparation = document.createElement("div");

            preparation.className = "preparation";

            preparation.innerHTML = `
                <div class="preparation-info">

                    ${prep.type ? `
                        <p class="preparation-type">
                            ${prep.type}
                        </p>
                    ` : ""}

                    <p class="mixture">
                        ${prep.mixture}
                    </p>

                    ${prep.fixed ? `
                        <p class="drug-note">
                            固定上限
                        </p>
                    ` : ""}

                </div>

                <div class="result">

                    <span class="result-label">
                        Max
                    </span>

                    <strong class="result-value">
                        —
                    </strong>

                    <span class="result-unit">
                        mL/hr
                    </span>

                </div>
            `;

            card.appendChild(preparation);

            resultItems.push({
                preparation: prep,
                element: preparation.querySelector(".result-value")
            });

        });

        drugList.appendChild(card);

    });

    updateResults();
}


// =========================
// 更新藥物計算結果
// =========================

function updateResults() {

    const BW = Number(weightInput.value);

    const validWeight =
        weightInput.value.trim() !== "" &&
        Number.isFinite(BW) &&
        BW > 0;

    resultItems.forEach((item) => {

        const prep = item.preparation;

        // 沒有有效體重時，不計算體重相關公式

        if (!prep.fixed && !validWeight) {

            item.element.textContent = "—";
            return;
        }

        try {

            const result = prep.calculate(BW);

            if (Number.isFinite(result) && result >= 0) {

                item.element.textContent = result.toFixed(2);

            } else {

                item.element.textContent = "—";

            }

        } catch (error) {

            item.element.textContent = "—";

            console.error("計算錯誤：", error);

        }

    });

}


// =========================
// 監聽體重輸入
// =========================

weightInput.addEventListener("input", updateResults);


// =========================
// 清除體重
// =========================

resetButton.addEventListener("click", () => {

    weightInput.value = "";

    updateResults();

    weightInput.focus();

});


// =========================
// 初始化網頁
// =========================

renderDrugs();