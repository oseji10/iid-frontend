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
} from '@mui/material';
import { PictureAsPdf } from '@mui/icons-material';
import { FinalBrief } from '@/types/finalBrief';
import { IssuanceLetterFormData, emptyIssuanceLetter } from '../../types/IssuanceLetter';
import { getIssuanceLetter, saveIssuanceLetter, downloadIssuanceLetterPdf } from '../../../services/IssuanceLetters';
import Can from '../../components/auth/Can';
import { usePermissions } from '../../contexts/permissionsContext';

const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95%',
  maxWidth: 620,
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

const IssuanceLetterModal: React.FC<Props> = ({ open, brief, onClose }) => {
  const { can } = usePermissions();
  const [formData, setFormData] = useState<IssuanceLetterFormData>(emptyIssuanceLetter());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && brief) {
      setError(null);
      load();
    }
  }, [open, brief?.id]);

  const load = async () => {
    if (!brief) return;
    setLoading(true);
    try {
      const existing = await getIssuanceLetter(brief.id);
      setFormData(existing ?? emptyIssuanceLetter());
    } catch (err) {
      setError('Failed to load issuance letter.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!brief) return;
    setSaving(true);
    setError(null);
    try {
      await saveIssuanceLetter(brief.id, formData);
    } catch (err) {
      setError(
        'Failed to save the issuance letter. Make sure the certificate has been created first — the letter refers to its acceptance reference.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    if (!brief) return;
    setDownloading(true);
    try {
      if (can('certificates.manage')) await handleSave();
      await downloadIssuanceLetterPdf(brief.id, { companyName: brief.companyName, yearOfClaim: brief.yearOfClaim });
    } finally {
      setDownloading(false);
    }
  };

  if (!brief) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        <Typography variant="h5" gutterBottom>
          Issuance Letter — {brief.companyName} ({brief.yearOfClaim})
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          The cover letter sent with the Acceptance Certificate — create the certificate first,
          since this letter quotes its acceptance reference.
        </Typography>

        {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={7}>
              <TextField
                fullWidth
                label="Letter Reference"
                placeholder="e.g. IID/1/AH. 1473/I/107"
                value={formData.letterReference}
                onChange={(e) => setFormData({ ...formData, letterReference: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={5}>
              <TextField
                fullWidth
                type="date"
                label="Letter Date"
                InputLabelProps={{ shrink: true }}
                value={formData.letterDate}
                onChange={(e) => setFormData({ ...formData, letterDate: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="CC Name (optional)"
                placeholder="e.g. the company's tax consultant"
                value={formData.ccName}
                onChange={(e) => setFormData({ ...formData, ccName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="CC Address (optional)"
                value={formData.ccAddress}
                onChange={(e) => setFormData({ ...formData, ccAddress: e.target.value })}
              />
            </Grid>
          </Grid>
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
            {downloading ? 'Preparing PDF...' : 'Save & Download'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default IssuanceLetterModal;