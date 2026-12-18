import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import toast from "react-hot-toast";

/**
 * Helper to wait for DOM element to exist
 */
const waitForElement = (id, maxAttempts = 15, delay = 100) => {
  return new Promise((resolve) => {
    let attempts = 0;
    const check = () => {
      const el = document.getElementById(id);
      if (el) return resolve(el);
      attempts++;
      if (attempts >= maxAttempts) return resolve(null);
      setTimeout(check, delay);
    };
    check();
  });
};

const CERT_W = 1123;
const CERT_H = 794;

/**
 * Render a clone of the certificate at a fixed desktop size, offscreen, so the
 * exported PDF/PNG is identical on phones and desktops (no cropped/hidden data).
 */
const captureFixedSize = async (element, options) => {
  const wrapper = document.createElement("div");
  wrapper.style.cssText = `position:fixed;left:-99999px;top:0;width:${CERT_W}px;height:${CERT_H}px;overflow:hidden;pointer-events:none;`;
  const clone = element.cloneNode(true);
  clone.removeAttribute("id");
  clone.style.cssText += `;width:${CERT_W}px;max-width:none;height:${CERT_H}px;aspect-ratio:auto;margin:0;border-radius:0;box-shadow:none;`;
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);
  try {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return await toPng(clone, { ...options, width: CERT_W, height: CERT_H, canvasWidth: CERT_W * 2, canvasHeight: CERT_H * 2 });
  } finally {
    document.body.removeChild(wrapper);
  }
};

export const downloadCertificateAsPDF = async (
  certificateId,
  studentName = "Student",
) => {
  const targetId = `certificate-${certificateId}`;
  let element = document.getElementById(targetId);

  if (!element) {
    element = await waitForElement(targetId);
  }

  if (!element) {
    toast.error("Opening browser print view for PDF...");
    window.print();
    return false;
  }

  const toastId = toast.loading("Generating PDF certificate...");

  try {
    const dataUrl = await captureFixedSize(element, {
      quality: 0.95,
      cacheBust: false,
      backgroundColor: "#ffffff",
      skipFonts: true,
      filter: (node) => {
        return !node.classList || !node.classList.contains("no-print");
      },
    });

    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    pdf.addImage(dataUrl, "PNG", 0, 0, 297, 210, undefined, "FAST");
    const safeName = (studentName || "Student")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");
    pdf.save(`Certificate_${safeName}_${certificateId}.pdf`);

    toast.success("Certificate PDF downloaded!", { id: toastId });
    return true;
  } catch (error) {
    console.warn("Direct PDF generation fallback:", error);
    toast.dismiss(toastId);
    window.print();
    return false;
  }
};

export const downloadCertificateAsImage = async (
  certificateId,
  studentName = "Student",
) => {
  const targetId = `certificate-${certificateId}`;
  let element = document.getElementById(targetId);

  if (!element) {
    element = await waitForElement(targetId);
  }

  if (!element) {
    toast.error("Certificate element not found.");
    return false;
  }

  const toastId = toast.loading("Generating PNG image...");

  try {
    const dataUrl = await captureFixedSize(element, {
      quality: 0.95,
      cacheBust: false,
      backgroundColor: "#ffffff",
      skipFonts: true,
      filter: (node) => {
        return !node.classList || !node.classList.contains("no-print");
      },
    });

    const link = document.createElement("a");
    const safeName = (studentName || "Student")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");
    link.download = `Certificate_${safeName}_${certificateId}.png`;
    link.href = dataUrl;
    link.click();

    toast.success("Certificate image downloaded!", { id: toastId });
    return true;
  } catch (error) {
    console.warn("PNG generation fallback:", error);
    toast.error("Opening browser print view instead...", { id: toastId });
    setTimeout(() => window.print(), 300);
    return false;
  }
};
