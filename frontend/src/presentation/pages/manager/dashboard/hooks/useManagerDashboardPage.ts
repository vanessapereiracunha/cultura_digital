import { useMemo, useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { useMetrics } from "../../../../hooks/useMetrics";

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function subtractDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() - days);
  return d;
}

export function useManagerDashboardPage() {
  const { user } = useAuth();

  const defaultEnd = useMemo(() => new Date(), []);
  const defaultStart = useMemo(() => subtractDays(new Date(), 29), []);

  const [draftStartDate, setDraftStartDate] = useState(() => toDateInputValue(defaultStart));
  const [draftEndDate, setDraftEndDate] = useState(() => toDateInputValue(defaultEnd));

  const [appliedStartDate, setAppliedStartDate] = useState(() => toDateInputValue(defaultStart));
  const [appliedEndDate, setAppliedEndDate] = useState(() => toDateInputValue(defaultEnd));
  const [dateError, setDateError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filters = useMemo(() => {
    const start = appliedStartDate ? new Date(`${appliedStartDate}T00:00:00`) : undefined;
    const end = appliedEndDate ? new Date(`${appliedEndDate}T23:59:59`) : undefined;

    return {
      municipalityId: user?.municipalityId,
      startDate: start,
      endDate: end,
    };
  }, [appliedEndDate, appliedStartDate, user?.municipalityId]);

  const { data: metrics, isLoading, isFetching, isError } = useMetrics(filters);

  const handleApplyFilters = () => {
    if (draftStartDate && draftEndDate && new Date(draftStartDate) > new Date(draftEndDate)) {
      setDateError("A data inicial deve ser menor ou igual a data final.");
      return;
    }
    setDateError("");
    setAppliedStartDate(draftStartDate);
    setAppliedEndDate(draftEndDate);
  };

  const normalizeAreaData = (data: Array<{ [key: string]: unknown; count: number }>) => {
    return data
      .map((item) => {
        const area =
          (item as { area?: string }).area ??
          (item as { area_ensino?: string }).area_ensino ??
          (item as { disciplina?: string }).disciplina ??
          (item as { nome?: string }).nome ??
          "Outro";
        return { area, count: item.count };
      })
      .filter((item) => item.count > 0);
  };

  return {
    draftStartDate,
    draftEndDate,
    appliedStartDate,
    appliedEndDate,
    dateError,
    sidebarOpen,
    metrics,
    isLoading,
    isFetching,
    isError,
    setDraftStartDate,
    setDraftEndDate,
    setSidebarOpen,
    handleApplyFilters,
    normalizeAreaData,
  };
}
