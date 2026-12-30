'use client';

import React, { useState } from 'react';
import {
  Box,
  Grid,
  TextField,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  CircularProgress,
  Divider,
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Alert from '@mui/material/Alert';
import {
  AssetCostCentre,
  FinalBriefFormData,
  emptyAssetCostCentre,
} from '@/types/finalBrief';

type Props = {
  companyId: number;
  initialData: FinalBriefFormData;
  submitting: boolean;
  onSubmit: (data: FinalBriefFormData) => void;
  onCancel: () => void;
  submitLabel?: string;
};

const currency = (value: number) =>
  (value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const FinalBriefForm: React.FC<Props> = ({
  companyId,
  initialData,
  submitting,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
}) => {
  const [formData, setFormData] = useState<FinalBriefFormData>({ ...initialData, companyId });

  const handleField = (field: keyof FinalBriefFormData) => (
    e: React.ChangeEvent<HTMLInputElement | { value: unknown }>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCostCentreChange = (
    index: number,
    field: keyof AssetCostCentre,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      assetCostCentres: prev.assetCostCentres.map((row, i) =>
        i === index
          ? {
              ...row,
              [field]: field === 'costCentreName' ? value : Number(value) || 0,
            }
          : row
      ),
    }));
  };

  const addCostCentreRow = () => {
    setFormData((prev) => ({
      ...prev,
      assetCostCentres: [...prev.assetCostCentres, emptyAssetCostCentre()],
    }));
  };

  const removeCostCentreRow = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      assetCostCentres: prev.assetCostCentres.filter((_, i) => i !== index),
    }));
  };

  // Item 5: disallowance is computed, not entered — mirrors the backend's
  // own calculation so the form shows the same figure that will be saved.
  const disallowanceAmount = Math.max(
    (Number(formData.amountClaimed) || 0) - (Number(formData.amountRecommended) || 0),
    0
  );

  const totals = formData.assetCostCentres.reduce(
    (acc, row) => ({
      local: acc.local + (Number(row.localContentValue) || 0),
      foreign: acc.foreign + (Number(row.foreignContentValue) || 0),
    }),
    { local: 0, foreign: 0 }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {/* Header / references */}
      <Typography variant="h6" gutterBottom>
        Final Brief Details
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Location of Assets"
            value={formData.locationOfAssets}
            onChange={handleField('locationOfAssets')}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            required
            label="Year of Claim"
            value={formData.yearOfClaim}
            onChange={handleField('yearOfClaim')}
          />
        </Grid>

        <Grid item xs={12} sm={8}>
          <TextField
            fullWidth
            label="NICE Ref./Form 1"
            value={formData.niceRefNo}
            onChange={handleField('niceRefNo')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Page"
            value={formData.niceRefPage}
            onChange={handleField('niceRefPage')}
          />
        </Grid>

        <Grid item xs={12} sm={8}>
          <TextField
            fullWidth
            label="Application Fee (Code)"
            value={formData.applicationFeeCode}
            onChange={handleField('applicationFeeCode')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Page"
            value={formData.applicationFeePage}
            onChange={handleField('applicationFeePage')}
          />
        </Grid>

        <Grid item xs={12} sm={8}>
          <TextField
            fullWidth
            label="Late Notification Fine (Code)"
            value={formData.lateNotificationFineCode}
            onChange={handleField('lateNotificationFineCode')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Page"
            value={formData.lateNotificationFinePage}
            onChange={handleField('lateNotificationFinePage')}
          />
        </Grid>

        <Grid item xs={12} sm={8}>
          <TextField
            fullWidth
            label="Collection Fee (Code)"
            value={formData.collectionFeeCode}
            onChange={handleField('collectionFeeCode')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Page"
            value={formData.collectionFeePage}
            onChange={handleField('collectionFeePage')}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Return Summary Page"
            value={formData.returnSummaryPage}
            onChange={handleField('returnSummaryPage')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Project Completion Forms Pages"
            placeholder="e.g. 156-159"
            value={formData.projectCompletionFormsPages}
            onChange={handleField('projectCompletionFormsPages')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Pre-Inspection Review Pages"
            value={formData.preInspectionReviewPages}
            onChange={handleField('preInspectionReviewPages')}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            type="date"
            label="Date of Inspection"
            InputLabelProps={{ shrink: true }}
            value={formData.dateOfInspection}
            onChange={handleField('dateOfInspection')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Inspection Report Pages"
            placeholder="e.g. 171-181"
            value={formData.inspectionReportPages}
            onChange={handleField('inspectionReportPages')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Evaluation Report Page"
            value={formData.evaluationReportPage}
            onChange={handleField('evaluationReportPage')}
          />
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* Funding & amounts */}
      <Typography variant="h6" gutterBottom>
        Funding &amp; Amounts
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Source of Funding"
            value={formData.sourceOfFunding}
            disabled
            helperText="Fixed for all briefs"
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            required
            type="number"
            label="Amount Claimed (N)"
            value={formData.amountClaimed}
            onChange={handleField('amountClaimed')}
            inputProps={{ min: 0, step: '0.01' }}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            required
            type="number"
            label="Amount Recommended (N)"
            value={formData.amountRecommended}
            onChange={handleField('amountRecommended')}
            inputProps={{ min: 0, step: '0.01' }}
          />
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* Asset cost centre breakdown */}
      <Typography variant="h6" gutterBottom>
        Breakdown of Recommended Values
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Asset Cost Centre</TableCell>
            <TableCell align="right">Local Content (N)</TableCell>
            <TableCell align="right">Foreign Content (N)</TableCell>
            <TableCell align="right">Total (N)</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {formData.assetCostCentres.map((row, index) => (
            <TableRow key={index}>
              <TableCell sx={{ minWidth: 220 }}>
                <TextField
                  fullWidth
                  size="small"
                  variant="standard"
                  value={row.costCentreName}
                  onChange={(e) => handleCostCentreChange(index, 'costCentreName', e.target.value)}
                />
              </TableCell>
              <TableCell align="right" sx={{ minWidth: 140 }}>
                <TextField
                  fullWidth
                  size="small"
                  variant="standard"
                  type="number"
                  inputProps={{ min: 0, step: '0.01', style: { textAlign: 'right' } }}
                  value={row.localContentValue}
                  onChange={(e) => handleCostCentreChange(index, 'localContentValue', e.target.value)}
                />
              </TableCell>
              <TableCell align="right" sx={{ minWidth: 140 }}>
                <TextField
                  fullWidth
                  size="small"
                  variant="standard"
                  type="number"
                  inputProps={{ min: 0, step: '0.01', style: { textAlign: 'right' } }}
                  value={row.foreignContentValue}
                  onChange={(e) => handleCostCentreChange(index, 'foreignContentValue', e.target.value)}
                />
              </TableCell>
              <TableCell align="right">
                {currency((Number(row.localContentValue) || 0) + (Number(row.foreignContentValue) || 0))}
              </TableCell>
              <TableCell>
                <IconButton
                  onClick={() => removeCostCentreRow(index)}
                  disabled={formData.assetCostCentres.length === 1}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell><strong>TOTAL, N</strong></TableCell>
            <TableCell align="right"><strong>{currency(totals.local)}</strong></TableCell>
            <TableCell align="right"><strong>{currency(totals.foreign)}</strong></TableCell>
            <TableCell align="right"><strong>{currency(totals.local + totals.foreign)}</strong></TableCell>
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
      <Button startIcon={<Add />} onClick={addCostCentreRow} sx={{ mt: 1 }}>
        Add Cost Centre
      </Button>

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Disallowance (N)"
            value={currency(disallowanceAmount)}
            disabled
            helperText="Amount Claimed − Amount Recommended"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={formData.status}
              onChange={handleField('status') as any}
            >
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="finalized">Finalized</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Item 1: comment box only appears once there's something to explain */}
        {disallowanceAmount > 0 && (
          <Grid item xs={12}>
            <Alert severity="warning" sx={{ mb: 1 }}>
              There is a disallowance of N {currency(disallowanceAmount)}. Please give a reason.
            </Alert>
            <TextField
              fullWidth
              required
              multiline
              rows={2}
              label="Reason for Disallowance"
              value={formData.disallowanceComment}
              onChange={handleField('disallowanceComment')}
            />
          </Grid>
        )}

        {/* Item 2: transfer checkbox — comment box only shows once checked */}
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={formData.hasTransfer}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, hasTransfer: e.target.checked }))
                }
              />
            }
            label="A transfer was made from one item to another"
          />
        </Grid>
        {formData.hasTransfer && (
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              multiline
              rows={2}
              label="Transfer Comment"
              placeholder="e.g. N2,000,000 transferred from Vehicles to Machinery & Equip Installation"
              value={formData.transferComment}
              onChange={handleField('transferComment')}
            />
          </Grid>
        )}
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* Sign-off */}
      <Typography variant="h6" gutterBottom>
        Sign-off
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Name of Officer"
            value={formData.officerName}
            onChange={handleField('officerName')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Designation"
            value={formData.officerDesignation}
            onChange={handleField('officerDesignation')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            type="date"
            label="Signature Date"
            InputLabelProps={{ shrink: true }}
            value={formData.officerSignatureDate}
            onChange={handleField('officerSignatureDate')}
          />
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
        <Button onClick={onCancel} disabled={submitting} type="button">
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} /> : null}
        >
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </Box>
    </Box>
  );
};

export default FinalBriefForm;