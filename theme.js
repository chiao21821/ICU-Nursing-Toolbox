(() => {
    "use strict";

    const storageKey = "icu-toolbox-theme";
    // 依序為主色、頁面背景、卡片背景。深色主題另外指定頁首色。
    const palettes = {
        classic: null,
        sakura: ["#963f64", "#fcf0f4", "#fffafb"],
        morandi: ["#486351", "#edf3ee", "#fbfdfb"],
        caramel: ["#835031", "#f8efe6", "#fffcf8"],
        lavender: ["#63488f", "#f4effa", "#fdfbff"],
        haze: ["#435e7b", "#eaf0f7", "#fbfcff"],
        mint: ["#25635d", "#e9f7f3", "#fafffd"],
        coral: ["#8e3d36", "#fff0eb", "#fffaf7"],
        mono: ["#222222", "#f2f2f2", "#ffffff"],
        midnight: ["#a9ccff", "#101827", "#18243a", "#203755"],
        forest: ["#a1d9b1", "#111e19", "#192b23", "#243e31"]
    };
    const defaultCustom = "#245b78";
    const colorPattern = /^#[0-9a-f]{6}$/i;
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const classicHeader = themeMeta.content;
    const propertyNames = [
        "accent", "page", "surface", "header", "text", "secondary",
        "subtle", "control", "border", "divider", "stripe"
    ];

    function readPreference() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved?.id === "custom" && colorPattern.test(saved.color)) {
                return saved;
            }
            if (Object.hasOwn(palettes, saved?.id)) {
                return { id: saved.id };
            }
        } catch {
            // 讀取失敗時仍可在本次開啟期間使用主題。
        }
        return { id: "classic" };
    }

    function rgb(hex) {
        return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
    }

    function mix(first, second, amount) {
        const target = rgb(second);
        const channels = rgb(first).map((channel, index) =>
            Math.round(channel + (target[index] - channel) * amount)
        );
        return "#" + channels.map(channel => channel.toString(16).padStart(2, "0")).join("");
    }

    function luminance(hex) {
        const channels = rgb(hex).map(channel => {
            const value = channel / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    }

    function customPalette(color) {
        const page = mix(color, "#ffffff", 0.94);
        // 自選色保留於頁首，文字和數值使用較深的同色系。
        let accent = color;
        while (luminance(accent) > 0.12) {
            accent = mix(accent, "#000000", 0.15);
        }
        return [accent, page, "#ffffff", color];
    }

    function applyTheme(preference) {
        const { id, color } = preference;
        const palette = id === "custom" ? customPalette(color) : palettes[id];
        root.dataset.theme = id;
        root.dataset.themeMode = id === "midnight" || id === "forest" ? "dark" : "light";

        if (!palette) {
            propertyNames.forEach(name => root.style.removeProperty("--theme-" + name));
            root.style.removeProperty("--theme-on-header");
            themeMeta.content = classicHeader;
            return;
        }

        const [accent, page, surface, header = accent] = palette;
        const dark = root.dataset.themeMode === "dark";
        const text = dark ? "#f1f5f9" : "#263747";
        const secondary = dark ? "#c3cfdd" : "#49596b";
        const values = [
            accent, page, surface, header, text, secondary,
            mix(surface, accent, 0.09), mix(surface, accent, 0.16),
            mix(surface, secondary, 0.58), mix(surface, secondary, 0.27),
            mix(surface, accent, 0.06)
        ];
        propertyNames.forEach((name, index) =>
            root.style.setProperty("--theme-" + name, values[index])
        );
        root.style.setProperty("--theme-on-header", luminance(header) > 0.179 ? "#000000" : "#ffffff");
        themeMeta.content = header;
    }

    const initial = readPreference();
    applyTheme(initial);

    document.addEventListener("DOMContentLoaded", () => {
        const trigger = document.querySelector("#theme-open");
        const dialog = document.querySelector("#theme-dialog");
        const buttons = dialog.querySelectorAll("[data-palette]");

        buttons.forEach(button => {
            const swatch = button.querySelector(".theme-swatch");
            if (!swatch) return;
            const [accent, page, surface] = palettes[button.dataset.palette] ??
                [defaultCustom, "#f0f5f9", "#ffffff"];
            swatch.style.background = `linear-gradient(90deg, ${accent} 0 34%, ${page} 34% 67%, ${surface} 67%)`;
        });
        trigger.addEventListener("click", () => dialog.showModal());
        trigger.hidden = false;
        const customRow = document.querySelector("#theme-custom");
        const picker = document.querySelector("#theme-color-picker");
        const reset = document.querySelector("#theme-reset");

        function updateControls(preference) {
            buttons.forEach(button => {
                button.setAttribute("aria-pressed", String(button.dataset.palette === preference.id));
            });
            customRow.hidden = preference.id !== "custom";
            if (preference.id === "custom") {
                picker.value = preference.color;
            }
        }

        function selectTheme(preference) {
            applyTheme(preference);
            updateControls(preference);
            try {
                if (preference.id === "classic") {
                    localStorage.removeItem(storageKey);
                } else {
                    localStorage.setItem(storageKey, JSON.stringify(preference));
                }
            } catch {
                // 儲存空間不可用時仍可切換主題。
            }
        }

        picker.value = defaultCustom;
        updateControls(initial);
        buttons.forEach(button => {
            button.addEventListener("click", () => selectTheme({
                id: button.dataset.palette,
                color: picker.value
            }));
        });
        picker.addEventListener("input", () =>
            selectTheme({ id: "custom", color: picker.value })
        );
        reset.addEventListener("click", () => {
            picker.value = defaultCustom;
            selectTheme({ id: "classic" });
        });
    });
})();
