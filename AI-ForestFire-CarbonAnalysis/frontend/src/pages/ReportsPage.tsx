import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Download,
  Search,
  FileText,
  Eye,
  X,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { mockReports } from '../data/mockData';
import { apiFetch } from '../utils/api';
import { toast } from 'sonner';

interface NormalizedReport {
  id: string;
  reportName: string;
  region: string;
  dateGenerated: string;
  detectionsCount: number;
  co2ImpactTons: number;
  burnedAreaHa?: number;
  severity?: string;
  status: string;
  fileSize: string;
  raw?: any;
}

const initialNormalized: NormalizedReport[] = mockReports.map((r) => ({
  id: r.id,
  reportName: r.reportName,
  region: r.region,
  dateGenerated: r.dateGenerated,
  detectionsCount: r.detectionsCount,
  co2ImpactTons: r.co2ImpactTons,
  status: r.status,
  fileSize: r.fileSize,
}));

function triggerBlobDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const ReportsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [reports, setReports] = useState<NormalizedReport[]>(initialNormalized);
  const [selectedReport, setSelectedReport] = useState<NormalizedReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const loadReports = async () => {
    try {
      const res = await apiFetch('/api/v1/reports?limit=25');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const mapped: NormalizedReport[] = data.map((item: any, idx: number) => ({
          id: item.report_number || item.id || `AGY-${idx + 1}`,
          reportName: item.incident_name || item.report_number || 'Wildfire Audit Report',
          region: item.region_name || 'Monitored Forest Reserve',
          dateGenerated: item.generated_at ? new Date(item.generated_at).toLocaleDateString() : '2026',
          detectionsCount: item.detections_count ?? 1,
          co2ImpactTons: Number(item.co2_emissions_tonnes ?? 0),
          burnedAreaHa: item.burned_area_hectares,
          severity: item.severity || 'Critical',
          status: item.status || 'Certified',
          fileSize: `${Math.max(4, Math.round(JSON.stringify(item).length / 128))} KB`,
          raw: item,
        }));
        setReports(mapped);
      }
    } catch {
      // Fall back to preloaded normalized reports
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const filteredReports = reports.filter(
    r =>
      r.reportName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const res = await apiFetch('/api/v1/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incident_name: `Wildfire Carbon Audit (${new Date().toISOString().slice(0, 10)})`,
          region_name: 'Bandipur Dry Deciduous Reserve',
          latitude: 11.6664,
          longitude: 76.6291,
          forest_type: 'tropical_dry_forest',
          burned_area_hectares: 5.2,
          co2_tonnes: 806.52,
          severity: 'Critical',
          dispatch_recommended: 'Immediate Agency Emergency Dispatch',
        }),
      });
      if (res.ok) {
        toast.success('New Certified Agency Audit Report Generated!');
        await loadReports();
      } else {
        toast.error('Failed to generate report from backend');
      }
    } catch {
      toast.error('Backend unreachable while generating report');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCSV = (report: NormalizedReport) => {
    const csvHeader = 'ReportID,ReportName,Region,DateGenerated,BurnedAreaHa,CO2Tonnes,Severity,Status\n';
    const safeName = report.reportName.replace(/"/g, '""');
    const safeRegion = report.region.replace(/"/g, '""');
    const csvRow = `"${report.id}","${safeName}","${safeRegion}","${report.dateGenerated}",${report.burnedAreaHa ?? 'N/A'},${report.co2ImpactTons},"${report.severity ?? 'Certified'}","${report.status}"\n`;
    triggerBlobDownload(`${report.id.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`, csvHeader + csvRow, 'text/csv;charset=utf-8;');
    toast.success(`Exported ${report.id}.csv`);
  };

  const handleDownloadJSONAudit = (report: NormalizedReport) => {
    const payload = JSON.stringify(report.raw ?? report, null, 2);
    triggerBlobDownload(`${report.id.replace(/[^a-zA-Z0-9_-]/g, '_')}_audit.json`, payload, 'application/json');
    toast.success(`Downloaded ${report.id}_audit.json`);
  };

  const handleExportPDF = (report: NormalizedReport) => {
    setSelectedReport(report);
  };

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
            <FileSpreadsheet className="w-8 h-8 text-emerald-500" />
            Environmental Compliance & Audit Reports
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Export certified disaster assessment logs and carbon offset documentation formatted for government audits.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<FileText className="w-4 h-4" />}
          onClick={handleGenerateReport}
          disabled={isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Generate New Report'}
        </Button>
      </div>

      {/* Main Table Card */}
      <Card className="p-6">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
            <CardTitle icon={<FileText className="w-5 h-5 text-emerald-500" />}>
              Audit Report Repository
            </CardTitle>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search report title or region..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Report Name</th>
                <th className="py-3 px-4">Region Covered</th>
                <th className="py-3 px-4">Date Generated</th>
                <th className="py-3 px-4">Detections</th>
                <th className="py-3 px-4">CO₂ Impact</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">File Size</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {filteredReports.map(report => (
                <tr key={report.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{report.reportName}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{report.region}</td>
                  <td className="py-3.5 px-4 text-slate-500">{report.dateGenerated}</td>
                  <td className="py-3.5 px-4 font-semibold">{report.detectionsCount}</td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    {report.co2ImpactTons.toLocaleString()} Tons
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="success">{report.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">{report.fileSize}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="!p-1.5"
                        title="Preview PDF Summary"
                        onClick={() => handleExportPDF(report)}
                      >
                        <Eye className="w-4 h-4 text-emerald-500" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="!px-2.5 !py-1 text-[11px]"
                        leftIcon={<Download className="w-3 h-3" />}
                        onClick={() => handleExportCSV(report)}
                      >
                        CSV
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* PDF Preview Summary Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <FileText className="w-6 h-6 text-emerald-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  PDF Audit Preview — {selectedReport.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 space-y-2">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selectedReport.reportName}</h4>
                <p className="text-slate-500">Region Scope: {selectedReport.region}</p>
                <p className="text-slate-500">Generated: {selectedReport.dateGenerated}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500">Total Detections Logged</span>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedReport.detectionsCount} Outbreaks
                  </div>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500">Net CO₂ Emissions Audited</span>
                  <div className="text-lg font-bold text-emerald-500 mt-0.5">
                    {selectedReport.co2ImpactTons.toLocaleString()} Metric Tons
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>
                Close Preview
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={() => {
                  handleDownloadJSONAudit(selectedReport);
                  setSelectedReport(null);
                }}
              >
                Download Audit JSON
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
