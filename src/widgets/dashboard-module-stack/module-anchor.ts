export function getDashboardModuleAnchorId(moduleId: string) {
  return `dashboard-module-${moduleId}`;
}

export function getDashboardModuleAnchorHref(moduleId: string) {
  return `#${getDashboardModuleAnchorId(moduleId)}`;
}
