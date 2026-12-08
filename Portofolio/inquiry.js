import { getLanguage, translateText } from "./language.js";
import { PORTFOLIO_EMAIL } from "./site-content.js";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("inquiry-form");
    const generateButton = document.getElementById("generate-inquiry");
    const status = document.getElementById("inquiry-status");
    const preview = document.getElementById("inquiry-preview");
    const messagePreview = document.getElementById("inquiry-message");
    const sendLink = document.getElementById("inquiry-send-link");
    if (!form || !generateButton || !status || !preview || !messagePreview || !sendLink) {
        console.error("Inquiry form elements are missing from the portfolio page.");
        return;
    }

    const clearDraft = () => {
        preview.hidden = true;
        status.textContent = "";
    };

    form.addEventListener("input", clearDraft);
    form.addEventListener("change", clearDraft);
    generateButton.addEventListener("click", () => {
        if (!form.reportValidity()) return;

        const language = getLanguage();
        const serviceField = form.querySelector('[name="service"]');
        const timelineField = form.querySelector('[name="timeline"]');
        const service = serviceField.selectedOptions[0].textContent.trim();
        const timeline = timelineField.selectedOptions[0].textContent.trim();
        const name = form.querySelector('[name="name"]').value.trim()
            || (language === "en" ? "Not provided" : "Belum dicantumkan");
        const details = form.querySelector('[name="details"]').value.trim();
        const message = language === "en"
            ? [
                "Hi Rio, I would like to discuss a service request.",
                `Service: ${service}`,
                `Name: ${name}`,
                `Context and requirements: ${details}`,
                `Target timing: ${timeline}`
            ].join("\n\n")
            : [
                "Halo Rio, saya ingin berdiskusi tentang kebutuhan layanan.",
                `Layanan: ${service}`,
                `Nama: ${name}`,
                `Konteks dan kebutuhan: ${details}`,
                `Target waktu: ${timeline}`
            ].join("\n\n");
        const channel = form.querySelector('[name="channel"]').value;

        if (channel === "whatsapp") {
            const contactButton = document.querySelector("#contact .contact-button");
            let whatsappUrl;
            try {
                whatsappUrl = new URL(contactButton.href);
            } catch {
                status.textContent = translateText("Tautan WhatsApp belum valid. Pilih email atau hubungi lewat tombol WhatsApp di atas.", language);
                return;
            }
            if (whatsappUrl.protocol !== "https:"
                || !["wa.me", "api.whatsapp.com"].includes(whatsappUrl.hostname)) {
                status.textContent = translateText("Tautan WhatsApp belum valid. Pilih email atau hubungi lewat tombol WhatsApp di atas.", language);
                return;
            }
            whatsappUrl.searchParams.set("text", message);
            sendLink.href = whatsappUrl.href;
            sendLink.target = "_blank";
            sendLink.rel = "noopener noreferrer";
            sendLink.className = "button button-primary";
            sendLink.textContent = translateText("Lanjutkan ke WhatsApp", language);
        } else if (channel === "email") {
            const subject = language === "en"
                ? `Portfolio inquiry: ${service}`
                : `Konsultasi layanan: ${service}`;
            sendLink.href = `mailto:${PORTFOLIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
            sendLink.removeAttribute("target");
            sendLink.removeAttribute("rel");
            sendLink.className = "button button-email";
            sendLink.textContent = translateText("Buka draf email", language);
        } else {
            status.textContent = translateText("Pilih WhatsApp atau email untuk melanjutkan.", language);
            return;
        }

        messagePreview.textContent = message;
        preview.hidden = false;
        status.textContent = translateText("Draf pesan siap. Tinjau dahulu sebelum membuka aplikasi.", language);
    });
});
