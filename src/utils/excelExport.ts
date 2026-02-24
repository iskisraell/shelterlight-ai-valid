import * as XLSX from 'xlsx';
import { ImageResult } from '../types';

export function exportToExcel(results: ImageResult[]) {
  const data = results.map(r => ({
    'Folder Name': r.folderName,
    'Image Name': r.image.name,
    'AI Result': r.aiResult ? (r.aiResult.lightsOn ? 'ON' : 'OFF') : 'N/A',
    'AI Confidence': r.aiResult ? `${(r.aiResult.confidence * 100).toFixed(1)}%` : 'N/A',
    'Human Override': r.humanOverride === null ? 'Pending' : (r.humanOverride ? 'Yes' : 'No'),
    'Final Status': r.finalStatus
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Analysis Results');

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  XLSX.writeFile(workbook, `ShelterLight_Report_${timestamp}.xlsx`);
}
