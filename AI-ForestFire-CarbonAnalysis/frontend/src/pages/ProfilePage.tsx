import React from 'react';
import {
  User,
  Award,
  BookOpen,
  Download,
  Clock,
  CheckCircle2,
  FileText,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { mockResearchPapers } from '../data/mockData';
import { toast } from 'sonner';

export const ProfilePage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Profile Header Hero Card */}
      <Card className="p-8 bg-gradient-to-r from-forest-900 via-slate-900 to-slate-950 text-white border-emerald-500/30">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-emerald-500 to-forest-600 p-1 shadow-2xl shrink-0">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
              alt="Dr. A. R. Bhosale"
              className="w-full h-full rounded-[22px] object-cover"
            />
          </div>

          <div className="space-y-2 text-center md:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <h1 className="text-2xl lg:text-3xl font-poppins font-extrabold text-white">Dr. A. R. Bhosale</h1>
              <Badge variant="success">Lead AI Researcher</Badge>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                Capstone Project Author
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Department of Computer Science & Environmental AI Intelligence — Specializing in real-time computer vision & carbon impact modelling.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-mono text-emerald-400 pt-1">
              <span>📧 bhosale@forestguard.ai</span>
              <span>📍 Western Ghats Bio-Reserve Node</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Grid: Research Papers & Dataset Downloads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Research Papers (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <CardHeader>
              <div>
                <CardTitle icon={<BookOpen className="w-5 h-5 text-emerald-500" />}>
                  Published Research Publications
                </CardTitle>
                <CardDescription>Peer-reviewed papers on YOLOv8 wildfire detection & carbon equations.</CardDescription>
              </div>
            </CardHeader>

            <div className="space-y-4">
              {mockResearchPapers.map(paper => (
                <div
                  key={paper.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{paper.journal} ({paper.year})</span>
                    <Badge variant="info">{paper.citationCount} Citations</Badge>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{paper.title}</h4>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{paper.abstract}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="font-mono text-[10px] text-slate-400">DOI: {paper.doi}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Download className="w-3.5 h-3.5" />}
                      onClick={() => toast.success(`Downloaded publication ${paper.id}.pdf`)}
                    >
                      Download PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Dataset Downloads & Activity Timeline */}
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <CardHeader>
              <CardTitle icon={<Download className="w-5 h-5 text-emerald-500" />}>
                Open Datasets
              </CardTitle>
            </CardHeader>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">Wildfire Optical-Thermal Dataset v4</div>
                <div className="text-slate-500">14,200 annotated frames with YOLOv8 bounding boxes</div>
                <button
                  onClick={() => toast.success('Dataset zip download initialized (2.4 GB)')}
                  className="mt-2 text-emerald-500 font-semibold hover:underline flex items-center gap-1"
                >
                  Download (2.4 GB) →
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">IPCC Carbon Combustion Coefficients</div>
                <div className="text-slate-500">Biomass density metrics across 12 tropical forest types</div>
                <button
                  onClick={() => toast.success('CSV table downloaded')}
                  className="mt-2 text-emerald-500 font-semibold hover:underline flex items-center gap-1"
                >
                  Download CSV (14 MB) →
                </button>
              </div>
            </div>
          </Card>

          {/* Activity Timeline */}
          <Card className="p-6 space-y-4">
            <CardHeader>
              <CardTitle icon={<Clock className="w-5 h-5 text-emerald-500" />}>
                Recent Activity
              </CardTitle>
            </CardHeader>

            <div className="space-y-3 text-xs border-l-2 border-slate-200 dark:border-slate-800 pl-4">
              <div className="relative space-y-0.5">
                <div className="font-bold text-slate-900 dark:text-white">Dispatched Emergency Alert ALT-109</div>
                <div className="text-slate-500">2 hours ago</div>
              </div>
              <div className="relative space-y-0.5">
                <div className="font-bold text-slate-900 dark:text-white">Uploaded YOLOv8 Neural Checkpoint v4.2</div>
                <div className="text-slate-500">Yesterday</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
