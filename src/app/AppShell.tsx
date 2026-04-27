import type { ReactNode } from 'react';

type AppShellProps = {
	children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
	return (
		<div
			data-testid="app-shell"
			className="relative min-h-screen overflow-x-hidden bg-white text-slate-950"
		>
			<div
				data-testid="app-shell-bg"
				className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_42%,#f4f8f5_100%)]"
			/>
			{children}
		</div>
	);
}
