import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { nextTick } from "vue";
import createWorker from "~/workers/pdf.worker?worker";

export const usePdfGenerator = () => {
  const isPrinting = ref(false);

  const generatePdf = async (elementId: string, fileName: string = "document.pdf") => {
    await nextTick();

    const element = document.getElementById(elementId);

    if (!element) {
      console.error(`Element with ID "${elementId}" not found`);
      return;
    }

    try {
      const canvas = await html2canvas(element);

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF();

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      pdf.save(fileName);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const printElement = async (elementId: string, fileName: string = "document.pdf") => {
    const el = document.getElementById(elementId);
    if (!el) return;

    setTimeout(async () => {
      const canvas = await html2canvas(el, { scale: 1.5 });
      const imgData = canvas.toDataURL("image/png");

      const worker = new createWorker();
      worker.postMessage({ imgData, fileName });

      worker.onmessage = (event) => {
        const { blob } = event.data;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        worker.terminate();
      };
    }, 0);
  };

  const printBillFast = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (!el) return;

    const printWindow = window.open("", "_blank");
    printWindow?.document.write(el.outerHTML);
    printWindow?.document.close();
    printWindow?.focus();
    printWindow?.print();
  };

  return { generatePdf, printElement, printBillFast };
};
