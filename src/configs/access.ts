// Which permission opens each page. The API checks the same keys (config/permissions.php in the backend).
// A list means any one of them is enough. Pages not listed are open to everyone signed in.
type Rule = string | string[]

const pageAccess: [path: string, rule: Rule][] = [
  ['/dashboard/schedule-2/new-schedule', 'companies.manage'],
  ['/dashboard/companies/new-company', 'companies.manage'],
  ['/dashboard/items', 'items.view'],
  ['/dashboard/inspection-extraction/new-extract', 'extracts.manage'],
  ['/dashboard/inspection-extraction', 'extracts.view'],
  ['/dashboard/asset-schedules', 'asset-schedules.view'],
  ['/dashboard/evaluations', 'evaluations.view'],
  ['/dashboard/companies/final-briefs', 'final-briefs.view'],
  ['/dashboard/companies/certificate', 'certificates.view'],
  ['/dashboard/analytics', ['final-briefs.view', 'certificates.view']],
  ['/dashboard/users', 'users.manage'],
  ['/dashboard/roles', 'admin']
]

export const ruleFor = (href: string): Rule | undefined => {
  if (href.startsWith('/dashboard/companies?new=')) return 'companies.manage'

  const path = href.split(/[?#]/)[0].replace(/\/$/, '')

  return pageAccess.find(([page]) => path === page || path.startsWith(`${page}/`))?.[1]
}
