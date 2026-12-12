import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { PageHeader } from '../layouts/AppLayout';
import { ErrorState, Skeleton, EmptyState } from '../components/ui/Feedback';
import AnalysisReport from '../components/resume/AnalysisReport';
import TailorResult from '../components/resume/TailorResult';
import { useAsync } from '../hooks/useAsync';
import { resumeService } from '../services/resumeService';
import { formatDateTime } from '../utils/format';

export default function ResumeRecordPage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(() => resumeService.get(id), [id]);

  const back = (
    <Link to="/history" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-300 ring-1 ring-white/10 hover:bg-white/5">
      <ArrowLeft className="h-4 w-4" aria-hidden /> Back to history
    </Link>
  );

  if (error?.status === 404) return <EmptyState icon={FileText} title="Report not found" description="It may have been deleted or belongs to another account." action={back} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !data) return <Skeleton className="h-96" />;

  return (
    <>
      <PageHeader eyebrow="Saved report" title={data.kind === 'analysis' ? 'Resume analysis' : 'Tailored resume'} description={`${data.fileName} · ${formatDateTime(data.createdAt)}`} actions={back} />
      {data.kind === 'analysis' ? <AnalysisReport result={data.result} /> : <TailorResult record={data} />}
    </>
  );
}
