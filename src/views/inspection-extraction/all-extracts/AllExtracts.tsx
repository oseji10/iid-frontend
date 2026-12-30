'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Typography, Modal, Box, Button } from '@mui/material';
import api from '../../../app/utils/api';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import SearchField from '../../../components/ui/SearchField';
import RowAction from '../../../components/ui/RowAction';
import Can from '../../../components/auth/Can';
import CompanyLink from '../../../components/ui/CompanyLink';
import { getCompanies } from '../../../../services/Companies';

type Extract = {
  companyName: string;
  extractId: number;
  fileNumber?: string | null;
  natureOfBusiness?: string | null;
  inspection_items?: any[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;

};

const modalStyle = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  maxWidth: 1100,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto',
};


const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const formatNumber = (value) => {
  if (!value) return '';
  return parseFloat(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};


const Extraction = () => {
  const [extracts, setExtracts] = useState<Extract[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [selectedExtract, setSelectedExtract] = useState<Extract | null>(null);
  const [companyIds, setCompanyIds] = useState<Record<string, number>>({});
  const params = useSearchParams();

  useEffect(() => {
    const fetchExtracts = async () => {
      try {
        const response = await api.get('/inspection_extract');
        setExtracts(response.data);
        setLoading(false);
      } catch (err) {
        setError('Extracts could not be loaded.');
        setLoading(false);
      }
    };

    fetchExtracts();
    getCompanies()
      .then(list => setCompanyIds(Object.fromEntries(list.map(c => [c.companyName, c.companyId]))))
      .catch(() => {});
  }, []);

  // A company page links here with ?open=<extract id>
  useEffect(() => {
    const id = Number(params.get('open'))
    const match = id && extracts.find(extract => extract.extractId === id)

    if (match) handleView(match)
  }, [extracts, params])

  const filteredExtracts = extracts.filter(extract =>
    `${extract.companyName} ${extract.fileNumber ?? ''}`.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

  const handleView = (extract: Extract) => {
    setSelectedExtract(extract);
    setOpenViewModal(true);
  };

  return (
    <>
      <PageHeader
        title='Inspection extracts'
        subtitle='Items recorded during inspections, with their costs and naira value.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Inspection extracts' }]}
        actions={
          <Can permission='extracts.manage'>
            <Button
              component={Link}
              href='/dashboard/inspection-extraction/new-extract'
              variant='contained'
              startIcon={<i className='ri-add-line' />}
            >
              New extract
            </Button>
          </Can>
        }
      />
      <DataTable
        rows={filteredExtracts}
        getKey={extract => extract.extractId}
        loading={loading}
        error={error}
        toolbar={
          <SearchField value={searchQuery} onChange={setSearchQuery} placeholder='Search company or file number' />
        }
        empty={
          <EmptyState
            icon='ri-search-eye-line'
            title={extracts.length ? 'No matching extracts' : 'No extracts yet'}
            description={extracts.length ? 'Try a different search.' : 'Record the items from an inspection to start.'}
          />
        }
        columns={[
          {
            label: 'Company',
            render: extract => {
              // Extracts store the company's name only, so link when it matches a registered company
              const id = companyIds[extract.companyName]

              return id ? (
                <CompanyLink id={id} name={extract.companyName} tab='extracts' />
              ) : (
                extract.companyName || 'N/A'
              )
            }
          },
          { label: 'File number', nowrap: true, render: extract => extract.fileNumber || 'N/A' },
          { label: 'Nature of business', render: extract => extract.natureOfBusiness || 'N/A' },
          { label: 'Items', align: 'right', render: extract => extract.inspection_items?.length ?? 0 },
          {
            label: 'Actions',
            align: 'right',
            render: extract => <RowAction label='View' icon='ri-eye-line' onClick={() => handleView(extract)} />
          }
        ]}
      />

      {/* View Modal */}
    
      <Modal open={openViewModal} onClose={() => setOpenViewModal(false)}>
  <Box sx={modalStyle}>
    <Typography variant="h5" gutterBottom>
      Extract Details
    </Typography>
    {selectedExtract && (
      <>
        <Typography variant="body1">
          <strong>Company Name:</strong> {selectedExtract.companyName}
        </Typography>
        <Typography variant="body1">
          <strong>File Number:</strong> {selectedExtract.fileNumber}
        </Typography>
        <Typography variant="body1">
          <strong>Nature of Business:</strong> {selectedExtract.natureOfBusiness}
        </Typography>
        
        {/* Table for Inspection Items */}
        {selectedExtract.inspection_items && selectedExtract.inspection_items.length > 0 && (
          <>
            <Typography variant="h6" gutterBottom mt={2}>
              Inspection Items
            </Typography>
            <div className="overflow-x-auto">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
              <thead>
                <tr>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Description</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Year</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Country</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Type</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Model</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Capacity</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Cost FOB</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Cost CIF</th>
                  {/* <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Currency</th> */}
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Exchange Rate</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Naira Value</th>
                  <th style={{ border: "1px solid var(--border-color)", padding: "8px" }}>Source</th>
                </tr>
              </thead>
              <tbody>
                {selectedExtract.inspection_items.map((item) => (
                  <tr key={item.extractItemId}>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.description || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.year || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.countryOfOrigin || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.type || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.model || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.capacity || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.costFob || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{formatNumber(item.costCif || "N/A")}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{formatNumber(item.exchangeRate || "N/A")} {item.currency || "N/A"}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>₦{formatNumber(item.nairaValue || "N/A")}</td>
                    <td style={{ border: "1px solid var(--border-color)", padding: "8px" }}>{item.source || "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
        <Box sx={{ mt: 4, textAlign: 'right' }}>
          <Button color="secondary" onClick={() => setOpenViewModal(false)}>Close</Button>
        </Box>
      </>
    )}
  </Box>
</Modal>



    </>
  );
};

export default Extraction;
