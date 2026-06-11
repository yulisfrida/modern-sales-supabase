import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export function exportSales(data) {
  const rows = data.map((item) => ({
    Invoice: item.nomor_invoice,
    Tanggal: new Date(
      item.tanggal
    ).toLocaleDateString('id-ID'),
    Total: Number(item.total),
  }));

  const totalOmzet = data.reduce(
    (sum, item) =>
      sum + Number(item.total || 0),
    0
  );

  rows.push({});
  rows.push({
    Invoice: 'TOTAL OMZET',
    Total: totalOmzet,
  });

  const worksheet =
    XLSX.utils.json_to_sheet(rows);

  const workbook =
    XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Penjualan'
  );

  const excelBuffer = XLSX.write(
    workbook,
    {
      bookType: 'xlsx',
      type: 'array',
    }
  );

  saveAs(
    new Blob([excelBuffer]),
    `laporan-penjualan-${Date.now()}.xlsx`
  );
}