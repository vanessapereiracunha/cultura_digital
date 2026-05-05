import type { jsPDF as JsPdfDocument } from "jspdf";
import type { MetricsData } from "../../application/ports";

type ExportMetricsPdfParams = {
  rootElement: HTMLElement;
  title: string;
  periodLabel: string;
  metrics: MetricsData;
  trendSelector?: string;
  pieSelector?: string;
  generatedByLabel?: string;
};

function addPdfHeader(doc: JsPdfDocument, title: string, subtitle: string) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(title, 14, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(subtitle, 14, 19);

  doc.setTextColor(17, 24, 39);
}

function formatNumber(value: number): string {
  return value.toLocaleString("pt-BR");
}

function getTrendTotal(item: { plans: number; activities: number; slides: number }) {
  return item.plans + item.activities + item.slides;
}

function buildInsights(metrics: MetricsData): string[] {
  const totalGenerated = metrics.totalPlans + metrics.totalActivities + metrics.totalSlides;
  const trend = metrics.generationTrend ?? [];
  const trendTotal = trend.reduce((acc, item) => acc + getTrendTotal(item), 0);
  const averageDaily = trend.length > 0 ? trendTotal / trend.length : 0;
  const topDay = trend.reduce<{ date: string; total: number } | null>((best, item) => {
    const current = { date: item.date, total: getTrendTotal(item) };
    if (!best || current.total > best.total) return current;
    return best;
  }, null);

  const insights: string[] = [];
  insights.push(`Foram gerados ${formatNumber(totalGenerated)} materiais no período analisado.`);

  if (averageDaily > 0) {
    insights.push(`Média diária de geração: ${formatNumber(Math.round(averageDaily))} materiais por dia.`);
  }

  if (topDay && topDay.total > 0) {
    const [year, month, day] = topDay.date.split("-");
    const label = year && month && day ? `${day}/${month}/${year}` : topDay.date;
    insights.push(`Pico de uso em ${label}, com ${formatNumber(topDay.total)} gerações.`);
  }

  if (metrics.totalProfessors > 0) {
    const perProfessor = totalGenerated / metrics.totalProfessors;
    insights.push(`Produtividade média por professor: ${perProfessor.toFixed(1).replace(".", ",")} materiais no período.`);
  }

  return insights.slice(0, 4);
}

function drawMetricBox(doc: JsPdfDocument, x: number, y: number, width: number, label: string, value: string) {
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(x, y, width, 24, 2, 2, "FD");

  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(label, x + 3, y + 8);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(value, x + 3, y + 18);
}

export async function exportMetricsReportPdf({
  rootElement,
  title,
  periodLabel,
  metrics,
  trendSelector = "[data-pdf-export-trend]",
  pieSelector = "[data-pdf-export-pie]",
  generatedByLabel,
}: ExportMetricsPdfParams): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;
  const headerSubtitle = generatedByLabel ? `${periodLabel} | ${generatedByLabel}` : periodLabel;
  const generatedAt = new Date().toLocaleString("pt-BR");

  addPdfHeader(doc, title, headerSubtitle);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Gerado em ${generatedAt}`, margin, 34);

  let currentY = 41;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Indicadores principais", margin, currentY);
  currentY += 4;

  const gap = 3;
  const boxWidth = (contentWidth - gap * 2) / 3;
  drawMetricBox(doc, margin, currentY, boxWidth, "Professores", formatNumber(metrics.totalProfessors));
  drawMetricBox(doc, margin + boxWidth + gap, currentY, boxWidth, "Disciplinas", formatNumber(metrics.totalDisciplines));
  drawMetricBox(doc, margin + (boxWidth + gap) * 2, currentY, boxWidth, "Unidades", formatNumber(metrics.totalUnits));
  currentY += 28;

  drawMetricBox(doc, margin, currentY, boxWidth, "Planos de aula", formatNumber(metrics.totalPlans));
  drawMetricBox(doc, margin + boxWidth + gap, currentY, boxWidth, "Atividades", formatNumber(metrics.totalActivities));
  drawMetricBox(doc, margin + (boxWidth + gap) * 2, currentY, boxWidth, "Slides", formatNumber(metrics.totalSlides));
  currentY += 31;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Insights para gestão", margin, currentY);
  currentY += 6;

  const insights = buildInsights(metrics);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);

  insights.forEach((insight) => {
    const wrapped = doc.splitTextToSize(`- ${insight}`, contentWidth);
    doc.text(wrapped, margin, currentY);
    currentY += wrapped.length * 4.3;
  });

  currentY += 2;
  const trendElement = rootElement.querySelector<HTMLElement>(trendSelector);
  if (trendElement) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("Tendência de geração", margin, currentY);
    currentY += 5;

    const canvas = await html2canvas(trendElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    const image = canvas.toDataURL("image/png", 1.0);

    const maxHeight = pageHeight - margin - currentY;
    let imageHeight = (canvas.height * contentWidth) / canvas.width;
    let imageWidth = contentWidth;

    if (imageHeight > maxHeight) {
      const ratio = maxHeight / imageHeight;
      imageHeight = maxHeight;
      imageWidth = contentWidth * ratio;
    }

    doc.addImage(image, "PNG", margin, currentY, imageWidth, imageHeight, undefined, "FAST");
    currentY += imageHeight + 5;
  }

  const pieElements = Array.from(rootElement.querySelectorAll<HTMLElement>(pieSelector)).slice(0, 3);
  const availableHeight = pageHeight - margin - currentY;

  if (pieElements.length > 0 && availableHeight > 24) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text("Distribuição por categoria (gráficos de pizza)", margin, currentY);
    currentY += 4;

    const gap = 3;
    const cardWidth = (contentWidth - gap * (pieElements.length - 1)) / pieElements.length;
    const maxCardHeight = pageHeight - margin - currentY;
    const cardHeight = Math.max(20, Math.min(42, maxCardHeight));

    for (let index = 0; index < pieElements.length; index += 1) {
      const pie = pieElements[index];
      const canvas = await html2canvas(pie, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const image = canvas.toDataURL("image/png", 1.0);
      const naturalHeight = (canvas.height * cardWidth) / canvas.width;
      const renderHeight = Math.min(naturalHeight, cardHeight);
      const x = margin + index * (cardWidth + gap);
      doc.addImage(image, "PNG", x, currentY, cardWidth, renderHeight, undefined, "FAST");
    }
  }

  const safeFileName = `relatorio_metricas_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(safeFileName);
}
