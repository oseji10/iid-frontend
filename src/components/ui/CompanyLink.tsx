// Next Imports
import Link from 'next/link'

// Service Imports
import { companyUrl } from '../../../services/Companies'

const CompanyLink = ({ id, name, tab }: { id: number | string; name?: string | null; tab?: string }) => (
  <Link href={companyUrl(id, tab)} className='font-medium text-textPrimary hover:text-primary hover:underline'>
    {name || `Company ${id}`}
  </Link>
)

export default CompanyLink
