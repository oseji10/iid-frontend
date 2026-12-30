'use client';

import React, { useEffect, useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Divider,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import { PictureAsPdf, Refresh, ContentCopy } from '@mui/icons-material';
import { CertificateFormData, emptyCertificate } from '../../../../src/types/Certificate';
import { FinalBrief } from '@/types/finalBrief';
import {
  getCertificate,
  getCertificateSuggestions,
  saveCertificate,
  regenerateCertificateReference,
  downloadCertificatePdf,
} from '../../../../services/Certificates';
import Can from '../../../components/auth/Can';
import { usePermissions } from '../../../contexts/permissionsContext';

const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95%',
  maxWidth: 720,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto' as const,
};

type Props = {
  open: boolean;
  brief: FinalBrief | null;
  onClose: () => void;
};

const CertificateModal: React.FC<Props> = ({ open, brief, onClose }) => {
  const { can } = usePermissions();
  const [formData, setFormData] = useState<CertificateFormData>(emptyCertificate());
  const [iidNo, setIidNo] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && brief) {
      setError(null);
      loadCertificate();
    }
  }, [open, brief?.id]);

  const loadCertificate = async () => {
    if (!brief) return;
    setLoading(true);
    try {
      const existing = await getCertificate(brief.id);
      if (existing) {
        setIidNo(existing.iidNo || '');
        setFormData({
          addressAndLocation: existing.addressAndLocation ?? '',
          nigerianEquityPercent: existing.nigerianEquityPercent,
          foreignEquityPercent: existing.foreignEquityPercent,
          localLoansPercent: existing.localLoansPercent,
          foreignLoansPercent: existing.foreignLoansPercent,
          previousInvestmentYear: existing.previousInvestmentYear ?? '',
          previousAcceptanceReference: existing.previousAcceptanceReference ?? '',
          previousInvestmentAmount: existing.previousInvestmentAmount,
        });
      } else {
        // Item 9: no certificate yet — pre-fill previous investment info
        // from this company's most recent prior-year certificate.
        setIidNo('');
        const suggestions = await getCertificateSuggestions(brief.id);
        setFormData({
          ...emptyCertificate(),
          addressAndLocation: brief.companyAddress ?? '',
          previousInvestmentYear: suggestions.previousInvestmentYear ?? '',
          previousAcceptanceReference: suggestions.previousAcceptanceReference ?? '',
          previousInvestmentAmount: suggestions.previousInvestmentAmount,
        });
      }
    } catch (err) {
      setError('Failed to load certificate details.');
    } finally {
      setLoading(false);
    }
  };

  const handleField = (field: keyof CertificateFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const isNumeric = [
      'nigerianEquityPercent',
      'foreignEquityPercent',
      'localLoansPercent',
      'foreignLoansPercent',
      'previousInvestmentAmount',
    ].includes(field);
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: isNumeric ? (value === '' ? null : Number(value)) : value,
    }));
  };

  const handleSave = async () => {
    if (!brief) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await saveCertificate(brief.id, formData);
      setIidNo(saved.iidNo || '');
    } catch (err) {
      setError('Failed to save certificate details.');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateReference = async () => {
    if (!brief) return;
    if (
      !window.confirm(
        'This issues a brand new acceptance reference number and cannot be undone (it permanently uses up the next sequence number). Only do this to correct a genuine mistake. Continue?'
      )
    ) {
      return;
    }
    setRegenerating(true);
    setError(null);
    try {
      const updated = await regenerateCertificateReference(brief.id);
      setIidNo(updated.iidNo || '');
    } catch (err) {
      setError('Failed to regenerate the acceptance reference.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!brief) return;
    setDownloading(true);
    try {
      if (can('certificates.manage')) await handleSave(); // persist the latest edits before generating the PDF
      await downloadCertificatePdf(brief.id, {
        companyName: brief.companyName,
        yearOfClaim: brief.yearOfClaim,
      });
    } finally {
      setDownloading(false);
    }
  };

  const copyReference = () => {
    if (iidNo) navigator.clipboard.writeText(iidNo);
  };

  if (!brief) return null;

  // Item 10: live client-side preview of the computed total — the
  // authoritative value is always recalculated server-side on save.
  const previewTotalInvestment =
    (Number(formData.previousInvestmentAmount) || 0) + (Number(brief.amountRecommended) || 0);

  const currency = (v: number) =>
    (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        <Typography variant="h5" gutterBottom>
          Certificate — {brief.companyName} ({brief.yearOfClaim})
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          This fills in the values only — it's designed to be printed directly onto the
          pre-printed Federal Ministry of Industry certificate sheet.
        </Typography>

        {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* Item 8: acceptance reference — always auto-generated, never typed in */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 1.5,
                mb: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'grey.50',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 'bold', mr: 1 }}>
                Acceptance Reference:
              </Typography>
              {iidNo ? (
                <>
                  <Chip label={iidNo} color="primary" variant="outlined" />
                  <Tooltip title="Copy">
                    <IconButton size="small" onClick={copyReference}>
                      <ContentCopy fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Can permission="certificates.manage">
                    <Tooltip title="Issue a new reference (only for genuine corrections)">
                      <span>
                        <IconButton size="small" onClick={handleRegenerateReference} disabled={regenerating}>
                          {regenerating ? <CircularProgress size={16} /> : <Refresh fontSize="small" />}
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Can>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Will be generated automatically when you save (uses the company's file
                  number — make sure one is assigned first).
                </Typography>
              )}
            </Box>

            <Grid container spacing={2}>
              {/* Item 6: Date of Issue field intentionally removed from the form for now */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Address and Location (as printed on the certificate)"
                  value={formData.addressAndLocation}
                  onChange={handleField('addressAndLocation')}
                  helperText="Defaults to the company's address — edit if the certificate should read differently."
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />
            {/* Item 7: renamed from "Financing Percentages" */}
            <Typography variant="h6" gutterBottom>Equity Composition</Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Nigerian Equity %"
                  value={formData.nigerianEquityPercent ?? ''}
                  onChange={handleField('nigerianEquityPercent')}
                  inputProps={{ min: 0, max: 100, step: '0.01' }}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Foreign Equity %"
                  value={formData.foreignEquityPercent ?? ''}
                  onChange={handleField('foreignEquityPercent')}
                  inputProps={{ min: 0, max: 100, step: '0.01' }}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Local Loans %"
                  value={formData.localLoansPercent ?? ''}
                  onChange={handleField('localLoansPercent')}
                  inputProps={{ min: 0, max: 100, step: '0.01' }}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Foreign Loans %"
                  value={formData.foreignLoansPercent ?? ''}
                  onChange={handleField('foreignLoansPercent')}
                  inputProps={{ min: 0, max: 100, step: '0.01' }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" gutterBottom>Previous Investment</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Previous Investment up to (year)"
                  value={formData.previousInvestmentYear}
                  onChange={handleField('previousInvestmentYear')}
                  helperText="Suggested from the company's prior-year certificate"
                />
              </Grid>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Acceptance Reference"
                  placeholder="e.g. C.125724-1473.44"
                  value={formData.previousAcceptanceReference}
                  onChange={handleField('previousAcceptanceReference')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Previous Investment Amount (N)"
                  value={formData.previousInvestmentAmount ?? ''}
                  onChange={handleField('previousInvestmentAmount')}
                  inputProps={{ min: 0, step: '0.01' }}
                  helperText="Item 9: from the company's previous year's file — editable if it needs correcting"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                {/* Item 10: always computed, never entered */}
                <TextField
                  fullWidth
                  label="Total Investments to Date (N)"
                  value={currency(previewTotalInvestment)}
                  disabled
                  helperText="Previous investment + this brief's amount recommended"
                />
              </Grid>
            </Grid>
          </>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button onClick={onClose} disabled={saving || downloading}>Close</Button>
          <Can permission="certificates.manage">
            <Button onClick={handleSave} variant="outlined" disabled={saving || downloading || loading}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </Can>
          <Button
            onClick={handleDownload}
            variant="contained"
            startIcon={downloading ? <CircularProgress size={18} color="inherit" /> : <PictureAsPdf />}
            disabled={downloading || loading}
          >
            {downloading ? 'Preparing PDF...' : 'Save & Download Certificate'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default CertificateModal;