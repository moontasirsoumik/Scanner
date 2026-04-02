import { useNavigate } from 'react-router';
import { useScanStore } from '../store/scanStore';
import { PageHeader } from '../components/layout/PageHeader';
import { ExportDialog } from '../components/export/ExportDialog';
import { useEffect } from 'react';

/** Export page: format selection + share/download */
export function ExportPage() {
  const navigate = useNavigate();
  const pages = useScanStore((s) => s.pages);

  useEffect(() => {
    if (pages.length === 0) navigate('/', { replace: true });
  }, [pages.length, navigate]);

  if (pages.length === 0) return null;

  return (
    <div className="flex flex-col flex-1">
      <PageHeader
        title="Export"
        onBack={() => navigate(-1)}
      />
      <ExportDialog />
    </div>
  );
}
