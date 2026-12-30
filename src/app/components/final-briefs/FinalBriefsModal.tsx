
'use client';

import React, { useEffect, useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  CircularProgress,
  Chip,
  Divider,
  Grid,
} from '@mui/material';
import { Visibility, Edit, Delete, PictureAsPdf, Add, ArrowBack, WorkspacePremium, MailOutline } from '@mui/icons-material';
import { FinalBrief, FinalBriefFormData, emptyFinalBrief } from '@/types/finalBrief';
import {
  getFinalBriefs,
  getFinalBrief,
  createFinalBrief,
  updateFinalBrief,
  deleteFinalBrief,
  downloadFinalBriefPdf,
} from '../../../../services/finalBriefs';
import FinalBriefForm from './FinalBriefForm';
import CertificateModal from '../certificates/CertificateModal';
import IssuanceLetterModal from '../IssuanceLetterModal';
import Can from '../../../components/auth/Can';

// Same modal chrome as the modals in Companies.tsx, just a touch wider to
// comfortably fit the breakdown table.
const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95%',
  maxWidth: 900,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto' as const,
};

const currency = (value: number) =>
  (value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

type Mode = 'list' | 'create' | 'edit' | 'view';

type CompanyRef = {
  companyId: number;
  companyName?: string;
};

type Props = {
  open: boolean;
  company: CompanyRef | null;
  onClose: () => void;

  // Open straight on a new or existing record instead of the list
  initialMode?: 'list' | 'create' | 'edit' | 'view';
  briefId?: number | null;
};

const FinalBriefsModal: React.FC<Props> = ({ open, company, onClose, initialMode = 'list', briefId = null }) => {
  const [mode, setMode] = useState<Mode>('list');
  const [briefs, setBriefs] = useState<FinalBrief[]>([]);
  const [selectedBrief, setSelectedBrief] = useState<FinalBrief | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [certificateBrief, setCertificateBrief] = useState<FinalBrief | null>(null);
  const [issuanceLetterBrief, setIssuanceLetterBrief] = useState<FinalBrief | null>(null);

  // Reset to the list every time the modal is opened for a (possibly
  // different) company.
  useEffect(() => {
    if (open && company) {
      setMode('list');
      setSelectedBrief(null);
      setError(null);
      loadBriefs();

      // Jump to the requested record
      if (initialMode === 'create') setMode('create');
      else if (initialMode === 'edit' && briefId) handleEdit({ id: briefId });
      else if (initialMode === 'view' && briefId) handleView({ id: briefId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, company?.companyId, initialMode, briefId]);

  const loadBriefs = async () => {
    if (!company) return;
    setLoading(true);
    try {
      const data = await getFinalBriefs(company.companyId);
      setBriefs(data);
    } catch (err) {
      setError('Failed to load final briefs.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMode('list');
    setSelectedBrief(null);
    setError(null);
    onClose();
  };

  const handleView = async (brief: { id: number }) => {
    setLoading(true);
    try {
      const full = await getFinalBrief(brief.id);
      setSelectedBrief(full);
      setMode('view');
    } catch (err) {
      setError('Failed to load final brief.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (brief: { id: number }) => {
    setLoading(true);
    try {
      const full = await getFinalBrief(brief.id);
      setSelectedBrief(full);
      setMode('edit');
    } catch (err) {
      setError('Failed to load final brief.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this final brief? This cannot be undone.')) return;
    await deleteFinalBrief(id);
    loadBriefs();
  };

  const handleDownload = async (brief: FinalBrief) => {
    setDownloadingId(brief.id);
    try {
      await downloadFinalBriefPdf(brief);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCreateSubmit = async (data: FinalBriefFormData) => {
    setSubmitting(true);
    setError(null);
    try {
      await createFinalBrief(data);
      setMode('list');
      loadBriefs();
    } catch (err) {
      setError('Failed to save final brief. Please check the form and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (data: FinalBriefFormData) => {
    if (!selectedBrief) return;
    setSubmitting(true);
    setError(null);
    try {
      await updateFinalBrief(selectedBrief.id, data);
      setMode('list');
      loadBriefs();
    } catch (err) {
      setError('Failed to update final brief. Please check the form and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!company) return null;

  const toFormData = (brief: FinalBrief): FinalBriefFormData => {
    const { companyName, companyAddress, totalLocalContent, totalForeignContent, grandTotal, createdAt, updatedAt, id, ...rest } = brief;
    return rest;
  };

  return (
    <>
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        {mode === 'list' && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">Final Briefs — {company.companyName}</Typography>
              <Can permission="final-briefs.manage">
                <Button variant="contained" startIcon={<Add />} onClick={() => setMode('create')}>
                  New Final Brief
                </Button>
              </Can>
            </Box>

            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Year of Claim</TableCell>
                      <TableCell>NICE Ref./Form 1</TableCell>
                      <TableCell align="right">Amount Recommended (N)</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {briefs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <Typography color="text.secondary">No final briefs yet for this company.</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                    {briefs.map((brief) => (
                      <TableRow key={brief.id}>
                        <TableCell>{brief.yearOfClaim}</TableCell>
                        <TableCell>{brief.niceRefNo || 'N/A'}</TableCell>
                        <TableCell align="right">{currency(brief.amountRecommended)}</TableCell>
                        <TableCell>
                          <Chip size="small" label={brief.status} color={brief.status === 'finalized' ? 'success' : 'default'} />
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" color="primary" onClick={() => handleView(brief)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                          <Can permission="final-briefs.manage">
                            <IconButton size="small" color="secondary" onClick={() => handleEdit(brief)}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Can>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleDownload(brief)}
                            disabled={downloadingId === brief.id}
                            title="Download PDF"
                          >
                            {downloadingId === brief.id ? <CircularProgress size={16} /> : <PictureAsPdf fontSize="small" />}
                          </IconButton>
                          <Can permission="final-briefs.delete">
                            <IconButton size="small" color="error" onClick={() => handleDelete(brief.id)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </Can>
                          <Can permission="certificates.view">
                            <IconButton
                              size="small"
                              color="secondary"
                              onClick={() => setCertificateBrief(brief)}
                              title="Certificate"
                            >
                              <WorkspacePremium fontSize="small" />
                            </IconButton>
                          </Can>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Box sx={{ mt: 3, textAlign: 'right' }}>
              <Button onClick={handleClose}>Close</Button>
            </Box>
          </>
        )}

        {mode === 'create' && (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <IconButton onClick={() => setMode('list')} sx={{ mr: 1 }}>
                <ArrowBack />
              </IconButton>
              <Typography variant="h5">New Final Brief — {company.companyName}</Typography>
            </Box>
            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
            <FinalBriefForm
              companyId={company.companyId}
              initialData={emptyFinalBrief(company.companyId)}
              submitting={submitting}
              onSubmit={handleCreateSubmit}
              onCancel={() => setMode('list')}
              submitLabel="Create Final Brief"
            />
          </>
        )}

        {mode === 'edit' && selectedBrief && (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <IconButton onClick={() => setMode('list')} sx={{ mr: 1 }}>
                <ArrowBack />
              </IconButton>
              <Typography variant="h5">Edit Final Brief — {company.companyName}</Typography>
            </Box>
            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
            <FinalBriefForm
              companyId={company.companyId}
              initialData={toFormData(selectedBrief)}
              submitting={submitting}
              onSubmit={handleEditSubmit}
              onCancel={() => setMode('list')}
              submitLabel="Update Final Brief"
            />
          </>
        )}

        {mode === 'view' && selectedBrief && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={() => setMode('list')} sx={{ mr: 1 }}>
                  <ArrowBack />
                </IconButton>
                <Typography variant="h5">Final Brief — {selectedBrief.yearOfClaim}</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Can permission="final-briefs.manage">
                  <Button variant="outlined" startIcon={<Edit />} onClick={() => setMode('edit')}>
                    Edit
                  </Button>
                </Can>
                <Can permission="certificates.view">
                  <Button
                    variant="outlined"
                    startIcon={<WorkspacePremium />}
                    onClick={() => setCertificateBrief(selectedBrief)}
                  >
                    Certificate
                  </Button>
                </Can>
                <Can permission="certificates.view">
                  <Button
                    variant="outlined"
                    startIcon={<MailOutline />}
                    onClick={() => setIssuanceLetterBrief(selectedBrief)}
                  >
                    Issuance Letter
                  </Button>
                </Can>
                <Button
                  variant="contained"
                  startIcon={downloadingId === selectedBrief.id ? <CircularProgress size={18} color="inherit" /> : <PictureAsPdf />}
                  onClick={() => handleDownload(selectedBrief)}
                  disabled={downloadingId === selectedBrief.id}
                >
                  {downloadingId === selectedBrief.id ? 'Preparing PDF...' : 'Download PDF'}
                </Button>
              </Box>
            </Box>

            <Typography variant="h6" align="center" gutterBottom sx={{ textDecoration: 'underline' }}>
              FINAL BRIEF
            </Typography>

            <Grid container spacing={1}>
              <Grid item xs={12}><strong>NAME OF COMPANY:</strong> {selectedBrief.companyName || 'N/A'}</Grid>
              <Grid item xs={12}><strong>ADDRESS:</strong> {selectedBrief.companyAddress || 'N/A'}</Grid>
              <Grid item xs={12}><strong>LOCATION OF ASSETS:</strong> {selectedBrief.locationOfAssets || 'N/A'}</Grid>
              <Grid item xs={12}><strong>YEAR OF CLAIM:</strong> {selectedBrief.yearOfClaim}</Grid>
              <Grid item xs={12}><strong>NICE REF./FORM 1:</strong> {selectedBrief.niceRefNo || 'N/A'} {selectedBrief.niceRefPage && `PAGE: ${selectedBrief.niceRefPage}`}</Grid>
              <Grid item xs={12}><strong>APPLICATION FEE:</strong> {selectedBrief.applicationFeeCode || 'N/A'} {selectedBrief.applicationFeePage && `PAGE: ${selectedBrief.applicationFeePage}`}</Grid>
              <Grid item xs={12}><strong>LATE NOTIFICATION FINE:</strong> {selectedBrief.lateNotificationFineCode || 'N/A'} {selectedBrief.lateNotificationFinePage && `PAGE: ${selectedBrief.lateNotificationFinePage}`}</Grid>
              <Grid item xs={12}><strong>COLLECTION FEE:</strong> {selectedBrief.collectionFeeCode || 'N/A'} {selectedBrief.collectionFeePage && `PAGE: ${selectedBrief.collectionFeePage}`}</Grid>
              <Grid item xs={12}><strong>RETURN SUMMARY PAGE:</strong> {selectedBrief.returnSummaryPage || 'N/A'}</Grid>
              <Grid item xs={12}><strong>PROJECT COMPLETION FORMS PAGES:</strong> {selectedBrief.projectCompletionFormsPages || 'N/A'}</Grid>
              <Grid item xs={12}><strong>PRE-INSPECTION REVIEW PAGES:</strong> {selectedBrief.preInspectionReviewPages || 'N/A'}</Grid>
              <Grid item xs={12}><strong>DATE OF INSPECTION:</strong> {formatDate(selectedBrief.dateOfInspection)}</Grid>
              <Grid item xs={12}><strong>INSPECTION REPORT PAGES:</strong> {selectedBrief.inspectionReportPages || 'N/A'}</Grid>
              <Grid item xs={12}><strong>EVALUATION REPORT PAGE:</strong> {selectedBrief.evaluationReportPage || 'N/A'}</Grid>
              <Grid item xs={12}><strong>SOURCE OF FUNDING:</strong> {selectedBrief.sourceOfFunding || 'N/A'}</Grid>
              <Grid item xs={12}><strong>AMOUNT CLAIMED:</strong> N {currency(selectedBrief.amountClaimed)}</Grid>
              <Grid item xs={12}><strong>AMOUNT RECOMMENDED:</strong> N {currency(selectedBrief.amountRecommended)}</Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle1" gutterBottom><strong>BREAKDOWN OF RECOMMENDED VALUES</strong></Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Asset Cost Centre</TableCell>
                  <TableCell align="right">Local Content (N)</TableCell>
                  <TableCell align="right">Foreign Content (N)</TableCell>
                  <TableCell align="right">Total (N)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {selectedBrief.assetCostCentres.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.costCentreName}</TableCell>
                    <TableCell align="right">{row.localContentValue > 0 ? currency(row.localContentValue) : '-'}</TableCell>
                    <TableCell align="right">{row.foreignContentValue > 0 ? currency(row.foreignContentValue) : '-'}</TableCell>
                    <TableCell align="right">{row.total && row.total > 0 ? currency(row.total) : '-'}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell><strong>TOTAL, N</strong></TableCell>
                  <TableCell align="right"><strong>{currency(selectedBrief.totalLocalContent)}</strong></TableCell>
                  <TableCell align="right"><strong>{selectedBrief.totalForeignContent > 0 ? currency(selectedBrief.totalForeignContent) : '-'}</strong></TableCell>
                  <TableCell align="right"><strong>{currency(selectedBrief.grandTotal)}</strong></TableCell>
                </TableRow>
              </TableBody>
            </Table>

            <Typography sx={{ mt: 2 }}>Disallowance: {selectedBrief.disallowance || 'Nil'}</Typography>

            <Divider sx={{ my: 2 }} />

            <Grid container spacing={1}>
              <Grid item xs={12}><strong>NAME OF OFFICER:</strong> {selectedBrief.officerName || 'N/A'}</Grid>
              <Grid item xs={12}>
                <strong>DESIGNATION:</strong> {selectedBrief.officerDesignation || 'N/A'} &nbsp;&nbsp;
                <strong>DATE:</strong> {formatDate(selectedBrief.officerSignatureDate)}
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, textAlign: 'right' }}>
              <Button onClick={() => setMode('list')}>Back to list</Button>
            </Box>
          </>
        )}
      </Box>
    </Modal>

    <CertificateModal
      open={!!certificateBrief}
      brief={certificateBrief}
      onClose={() => setCertificateBrief(null)}
    />
    <IssuanceLetterModal
      open={!!issuanceLetterBrief}
      brief={issuanceLetterBrief}
      onClose={() => setIssuanceLetterBrief(null)}
    />
    </>
  );
};

export default FinalBriefsModal;