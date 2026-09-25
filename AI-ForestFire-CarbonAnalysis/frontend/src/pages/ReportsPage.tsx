import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Search,
  FileText,
  Eye,
  CheckCircle2,
  Calendar,
  X,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { mockReports } from '../data/mockData';
import { toast } from 'sonner';

export const ReportsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState<(typeof mockReports)[0] | null>(null);

  const filteredReports = mockReports.filter(
    r =>
      r.reportName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = (reportName: string) => {
    toast.success(`Exporting ${reportName} to CSV`, {
      description: 'Download started automatically.',
    });
  };

  const handleExportPDF = (report: (typeof mockReports)[0]) => {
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
          onClick={() => toast.info('Generating new Q3 2026 Audit Report...')}
        >
          Generate New Report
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
                        onClick={() => handleExportCSV(report.reportName)}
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
                  toast.success(`Downloaded ${selectedReport.reportName}.pdf`);
                  setSelectedReport(null);
                }}
              >
                Download Official PDF
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
