import { getLanguage, translateText } from "./language.js";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("network-clarity-form");
    const buildButton = document.getElementById("network-clarity-build");
    const count = document.getElementById("network-clarity-count");
    const status = document.getElementById("network-clarity-status");
    const result = document.getElementById("network-clarity-result");
    const summary = document.getElementById("network-clarity-summary");
    const useButton = document.getElementById("network-clarity-use");
    const inquiryForm = document.getElementById("inquiry-form");

    if (!form || !buildButton || !count || !status || !result || !summary || !useButton) {
        console.error("Network Clarity Check elements are missing from the portfolio page.");
        return;
    }

    let lastInsertedNote = "";
    const getSelectedTopics = () => [...form.querySelectorAll('input[name="network-topic"]:checked')];
    const getTopicLabel = (input) =>
        input.closest("label")?.querySelector(".network-topic-title")?.textContent.trim() || "";

    const updateSelection = () => {
        const selected = getSelectedTopics();
        const language = getLanguage();
        const amount = selected.length;
        count.textContent = language === "en"
            ? `${amount} ${amount === 1 ? "topic" : "topics"} selected`
            : `${amount} topik dipilih`;
        buildButton.disabled = amount === 0;
        result.hidden = true;
        summary.replaceChildren();
        status.textContent = "";
    };

    form.addEventListener("change", updateSelection);
    updateSelection();

    buildButton.addEventListener("click", () => {
        const selected = getSelectedTopics();
        if (selected.length === 0) {
            status.textContent = translateText("Pilih minimal satu topik untuk menyiapkan ringkasan.");
            return;
        }

        const topicLabels = selected.map(getTopicLabel);
        if (topicLabels.some((label) => !label)) {
            status.textContent = translateText("Ringkasan belum dapat disiapkan karena label topik tidak tersedia.");
            console.error("A selected Network Clarity Check topic is missing its title.");
            return;
        }

        topicLabels.forEach((title) => {
            const item = document.createElement("li");
            item.textContent = title;
            summary.append(item);
        });

        if (summary.childElementCount === 0) {
            status.textContent = translateText("Ringkasan belum dapat disiapkan karena label topik tidak tersedia.");
            return;
        }

        result.hidden = false;
        status.textContent = "";
    });

    useButton.addEventListener("click", () => {
        const details = inquiryForm?.querySelector('[name="details"]');
        const service = inquiryForm?.querySelector('[name="service"]');
        const selected = getSelectedTopics();
        if (!details || !service || selected.length === 0) {
            status.textContent = translateText("Form brief atau kolom detail tidak ditemukan. Ringkasan belum disalin.");
            console.error("Cannot transfer Network Clarity Check notes into the inquiry form.");
            return;
        }

        const language = getLanguage();
        const topicLabels = selected.map(getTopicLabel);
        if (topicLabels.some((label) => !label)) {
            status.textContent = translateText("Ringkasan belum dapat disiapkan karena label topik tidak tersedia.");
            console.error("A selected Network Clarity Check topic is missing its title.");
            return;
        }

        const note = [
            language === "en" ? "Network Clarity Check notes:" : "Catatan Network Clarity Check:",
            ...topicLabels.map((label) => `- ${label}`)
        ].join("\n");
        let existingDetails = details.value.trim();
        if (lastInsertedNote && existingDetails.endsWith(lastInsertedNote)) {
            existingDetails = existingDetails.slice(0, -lastInsertedNote.length).trimEnd();
        }
        const combinedDetails = existingDetails ? `${existingDetails}\n\n${note}` : note;

        if (combinedDetails.length > details.maxLength) {
            status.textContent = translateText("Ringkasan dan teks yang sudah ada melebihi batas 600 karakter. Ringkas teks brief terlebih dahulu.");
            details.focus();
            return;
        }

        const serviceValues = [...new Set(selected.map((input) => input.dataset.briefService).filter(Boolean))];
        service.value = serviceValues.length === 1 ? serviceValues[0] : "other";
        details.value = combinedDetails;
        lastInsertedNote = note;
        service.dispatchEvent(new Event("change", { bubbles: true }));
        details.dispatchEvent(new Event("input", { bubbles: true }));
        status.textContent = translateText("Ringkasan telah ditambahkan ke brief. Tinjau dan sesuaikan sebelum membuat draf.");

        document.getElementById("project-inquiry")?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        });
        details.focus({ preventScroll: true });
    });
});
