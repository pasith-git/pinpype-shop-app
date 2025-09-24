import jsPDF from "jspdf";

self.onmessage = (event) => {
  const { imgData, fileName } = event.data;

  try {
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pageWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pdfHeight);

    const pdfBlob = pdf.output("blob");
    postMessage({ blob: pdfBlob, fileName });
  } catch (err) {
    postMessage({ error: err });
  }
};
