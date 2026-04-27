import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useDashboardFilters } from '@/features/dashboard-filters/use-filters';
import { dashboardModuleCatalog } from '@/pages/dashboard/config/module-catalog';
import { downloadReportTablesWorkbook } from '@/shared/reporting/excel-export';
import { DashboardFiltersBar } from '@/widgets/dashboard-filters/DashboardFiltersBar';
import { DashboardHeader } from '@/widgets/dashboard-header/DashboardHeader';
import { DashboardModuleStack } from '@/widgets/dashboard-module-stack/DashboardModuleStack';
import { buildDashboardExportSheets } from './lib/build-dashboard-export';

export function DashboardPage() {
	const { filters, updateFilter } = useDashboardFilters();
	const deferredFilters = useDeferredValue(filters);
	const [headerHeight, setHeaderHeight] = useState(0);
	const dataModules = useMemo(
		() =>
			dashboardModuleCatalog.filter(
				definition => definition.availability === 'data',
			),
		[],
	);
	const exportModuleQueries = useQueries({
		queries: dataModules.map(definition =>
			definition.createQuery(deferredFilters),
		),
	});
	const exportModuleStates = useMemo(
		() =>
			Object.fromEntries(
				dataModules.map((definition, index) => {
					const query = exportModuleQueries[index];

					return [
						definition.id,
						{
							data: query?.data,
							isLoading: Boolean(
								query?.isLoading || query?.isFetching,
							),
						},
					];
				}),
			),
		[dataModules, exportModuleQueries],
	);
	const exportSheets = useMemo(
		() =>
			buildDashboardExportSheets({
				modules: dataModules,
				moduleStates: exportModuleStates,
				filters: deferredFilters,
			}),
		[dataModules, deferredFilters, exportModuleStates],
	);
	const isModuleStackPending =
		deferredFilters.farm !== filters.farm ||
		deferredFilters.dateFrom !== filters.dateFrom ||
		deferredFilters.dateTo !== filters.dateTo;
	const isExportDisabled =
		isModuleStackPending ||
		exportModuleQueries.some(
			query => query.isLoading || query.isFetching,
		) ||
		exportSheets.length === 0;

	const handleExport = useCallback(() => {
		if (isExportDisabled) {
			return;
		}

		downloadReportTablesWorkbook({
			sheets: exportSheets,
			context: deferredFilters,
		});
	}, [deferredFilters, exportSheets, isExportDisabled]);

	return (
		<>
			<DashboardHeader onHeightChange={setHeaderHeight}>
				<DashboardFiltersBar
					filters={filters}
					onChange={updateFilter}
					onExport={handleExport}
					isExportDisabled={isExportDisabled}
				/>
			</DashboardHeader>

			<main
				aria-busy={isModuleStackPending}
				className="mx-auto flex w-full max-w-480 flex-col gap-3 px-4 py-4 md:px-6 lg:px-8"
				style={{ paddingTop: headerHeight }}
			>
				<DashboardModuleStack
					filters={deferredFilters}
					modules={dashboardModuleCatalog}
				/>
			</main>
		</>
	);
}
