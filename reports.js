function reports() {
  const range =
    period === "Daily"
      ? dateText(end)
      : dateText(startDate(period, end)) + " — " + dateText(end);
  return `<section class="card report">
 ${icon("file-down")}<h2>${t("Shop report")}</h2>
 <p>${t("Purchases, sales and profit")}</p>
 <div class="segments">${["Daily", "Weekly", "Monthly"].map((k) => btn("period:" + k, t(k), k === period ? "active" : "")).join("")}</div>
 <b>${range}</b>
 ${btn("pdf", icon("file-down") + t("Download PDF"))}
 <details><summary>${t("Change date")}</summary>${field("Date", "end", end, "date", `max="${day()}"`)}</details>
 </section>`;
}
function reportData() {
  const start = startDate(period, end);
  const rows = ledger(shop, end).rows.filter(
    (e) => e.date >= start && e.kind !== "adjust",
  );
  const grouped = new Map();
  for (const e of rows) {
    if (!grouped.has(e.id))
      grouped.set(e.id, {
        product: e.p,
        buy: 0,
        sell: 0,
        revenue: 0,
        spent: 0,
      });
    const item = grouped.get(e.id);
    item[e.kind] += e.qty;
    if (e.kind === "buy") item.spent += e.total;
    else item.revenue += e.total;
  }
  return {
    start,
    totals: stats(rows),
    items: [...grouped.values()].sort((a, b) => a.product.id - b.product.id),
  };
}
// The browser draws the text so Urdu and Pashto keep their joined letter forms.
function drawSheet(report, index, pageCount) {
  const canvas = document.createElement("canvas");
  canvas.width = 1488;
  canvas.height = 2105;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  const green = "#174d35",
    dark = "#202a24",
    grey = "#54665b",
    rtl = lang !== "en";
  function block(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(rtl ? 744 - x - w : x, y, w, h);
  }
  function line(
    text,
    x,
    y,
    size = 16,
    color = dark,
    bold = false,
    width = 650,
    align = "start",
  ) {
    c.font = `${bold ? 700 : 450} ${size}px Inter, Arabic, sans-serif`;
    c.direction = rtl ? "rtl" : "ltr";
    c.textAlign = align;
    c.fillStyle = color;
    c.fillText(text, rtl ? 744 - x : x, y, width);
  }
  const cash = (n) => "Rs. " + fmt(Math.round(n * 100) / 100);
  const { start, totals, items } = report;
  block(0, 0, 744, 1053, "white");
  block(0, 0, 744, 10, green);
  line("MewaStock", 42, 67, 26, green, true, 270);
  line(shop.profile.shop, 702, 67, 20, green, true, 360, "end");
  line(t("Shop report") + " · " + t(period), 42, 133, 30, dark, true);
  line(
    start === end ? dateText(end) : dateText(start) + " — " + dateText(end),
    42,
    170,
    17,
    grey,
  );
  block(42, 208, 660, 108, green);
  const sums = [
    ["Total cost", totals.spent],
    ["Revenue", totals.revenue],
    ["Profit", totals.profit],
  ];
  sums.forEach(([k, n], i) => {
    line(t(k), 59 + i * 219, 248, 16, "#cbe8d5", false, 190);
    line(cash(n), 59 + i * 219, 285, 22, "white", true, 192);
  });
  const columns = [
    ["Product", 50, 172],
    ["Purchased", 231, 102],
    ["Total cost", 342, 115],
    ["Sold", 467, 94],
    ["Revenue", 567, 130],
  ];
  block(42, 351, 660, 46, "#eaf2e9");
  columns.forEach(([label, x, w]) =>
    line(t(label), x, 381, 15, green, true, w),
  );
  const batch = items.slice(index * 12, index * 12 + 12);
  if (!batch.length) line(t("No records yet"), 50, 447, 17, grey);
  batch.forEach(({ product: p, buy, sell, spent, revenue }, i) => {
    const y = 397 + i * 46;
    if (i % 2) block(42, y, 660, 46, "#f6f8f5");
    const qty = (n) => (n ? fmt(round(n)) + " " + t(p.unit) : "–");
    const cells = [nameOf(p), qty(buy), cash(spent), qty(sell), cash(revenue)];
    columns.forEach(([, x, w], j) =>
      line(cells[j], x, y + 29, 15, dark, j === 0, w),
    );
  });
  block(42, 966, 660, 1, "#dce5dc");
  line(t("Gross profit before expenses"), 42, 999, 14, grey, false, 520);
  line(`${index + 1} / ${pageCount}`, 702, 999, 14, grey, true, 90, "end");
  return atob(canvas.toDataURL("image/jpeg", 0.94).split(",")[1]);
}
// Each A4 page holds one JPEG. Offsets count bytes in the binary string.
function makePdf(report) {
  const count = Math.max(1, Math.ceil(report.items.length / 12));
  let data = "%PDF-1.4\n%âãÏÓ\n";
  const offsets = [0];
  function object(text) {
    offsets.push(data.length);
    data += `${offsets.length - 1} 0 obj\n${text}\nendobj\n`;
  }
  function stream(options, content) {
    object(
      `<< ${options} /Length ${content.length} >>\nstream\n${content}\nendstream`,
    );
  }
  object("<< /Type /Catalog /Pages 2 0 R >>");
  const kids = Array.from({ length: count }, (_, i) => `${3 + i * 3} 0 R`).join(
    " ",
  );
  object(`<< /Type /Pages /Count ${count} /Kids [${kids}] >>`);
  for (let i = 0; i < count; i++) {
    const page = 3 + i * 3;
    object(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Sheet ${page + 1} 0 R >> >> /Contents ${page + 2} 0 R >>`,
    );
    stream(
      "/Type /XObject /Subtype /Image /Width 1488 /Height 2105 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",
      drawSheet(report, i, count),
    );
    stream("", "q 595 0 0 842 0 0 cm /Sheet Do Q");
  }
  const pos = data.length;
  data += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (const n of offsets.slice(1))
    data += String(n).padStart(10, "0") + " 00000 n \n";
  return (
    data +
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF\n`
  );
}
async function downloadReport() {
  const button = $("[data-act=pdf]");
  button.disabled = true;
  working = true;
  try {
    await document.fonts.ready;
    const name = `MewaStock-${period}-${end}.pdf`;
    const data = makePdf(reportData());
    if (window.Mewa) {
      window.Mewa.saveReport(name, btoa(data));
    } else {
      const link = document.createElement("a");
      link.download = name;
      const bytes = new Uint8Array(data.length);
      for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
      link.href = URL.createObjectURL(
        new Blob([bytes], { type: "application/pdf" }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    }
  } catch {
    toast("Could not save. Check device storage.");
  } finally {
    button.disabled = false;
    working = false;
  }
}
window.reportSaved = (ok) =>
  toast(ok ? "PDF saved" : "Could not save. Check device storage.");
