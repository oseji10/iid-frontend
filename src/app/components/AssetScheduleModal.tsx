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
  TextField,
  Grid,
  Chip,
  Alert,
} from '@mui/material';
import { Visibility, Edit, Delete, Add, ArrowBack, PictureAsPdf } from '@mui/icons-material';
import {
  AssetSchedule,
  AssetScheduleFormData,
  AssetScheduleItem,
  emptyAssetSchedule,
  emptyAssetScheduleItem,
} from '../../types/AssetSchedule';
import {
  getAssetSchedules,
  getAssetSchedule,
  createAssetSchedule,
  updateAssetSchedule,
  deleteAssetSchedule,
  downloadAssetSchedulePdf,
} from '../../../services/AssetSchedules';
import { classifyAssetCategory, ASSET_CATEGORIES } from '../utils/assetCategoryClassifier';
import Can from '../../components/auth/Can';

const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '100%', sm: '95%' },
  height: { xs: '100%', sm: 'auto' },
  maxWidth: { xs: '100%', sm: 1000 },
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: { xs: 2, sm: 4 },
  borderRadius: { xs: 0, sm: 2 },
  maxHeight: { xs: '100%', sm: '90vh' },
  overflowY: 'auto' as const,
};

const currency = (v: number) =>
  (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Mode = 'list' | 'form' | 'view';
type CompanyRef = { companyId: number; companyName?: string };

type Props = {
  open: boolean;
  company: CompanyRef | null;
  onClose: () => void;

  // Open straight on a new or existing record instead of the list
  initialMode?: 'list' | 'create' | 'edit' | 'view';
  recordId?: number | null;
};

// Shape of a Laravel validation error response, e.g.
// { message: "...", errors: { year_of_claim: ["The year of claim field is required."] } }
type ApiValidationError = {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
};

const AssetScheduleModal: React.FC<Props> = ({ open, company, onClose, initialMode = 'list', recordId = null }) => {
  const [mode, setMode] = useState<Mode>('list');
  const [schedules, setSchedules] = useState<AssetSchedule[]>([]);
  const [selected, setSelected] = useState<AssetSchedule | null>(null);
  const [formData, setFormData] = useState<AssetScheduleFormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Field-level validation errors from the backend, keyed exactly as
  // Laravel sends them (e.g. "year_of_claim", "items.0.category").
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Tracks which item rows the evaluator has manually set a category on
  // (either by picking one directly, or because it already had one when
  // editing an existing schedule). Auto-suggestion from the description
  // only applies to rows NOT in this set, so it never clobbers a
  // deliberate choice.
  const [categoryTouched, setCategoryTouched] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (open && company) {
      setMode('list');
      setError(null);
      setFieldErrors({});
      load();

      // Jump to the requested record
      if (initialMode === 'create') handleCreate();
      else if (initialMode === 'edit' && recordId) handleEdit({ id: recordId });
      else if (initialMode === 'view' && recordId) handleView({ id: recordId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, company?.companyId, initialMode, recordId]);

  const load = async () => {
    if (!company) return;
    setLoading(true);
    try {
      setSchedules(await getAssetSchedules(company.companyId));
    } catch (err) {
      setError('Failed to load asset schedules.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMode('list');
    setSelected(null);
    onClose();
  };

  const handleCreate = () => {
    if (!company) return;
    setFormData(emptyAssetSchedule(company.companyId));
    setSelected(null);
    setCategoryTouched(new Set());
    setError(null);
    setFieldErrors({});
    setMode('form');
  };

  const handleEdit = async (schedule: { id: number }) => {
    setLoading(true);
    try {
      const full = await getAssetSchedule(schedule.id);
      setSelected(full);
      setFormData({
        companyId: full.companyId,
        yearOfClaim: full.yearOfClaim,
        dateOfInspection: full.dateOfInspection,
        niceNo: full.niceNo,
        periodFrom: full.periodFrom,
        periodTo: full.periodTo,
        natureOfBusiness: full.natureOfBusiness,
        items: full.items,
      });
      setCategoryTouched(
        new Set(full.items.reduce<number[]>((acc, it, i) => (it.category ? [...acc, i] : acc), []))
      );
      setError(null);
      setFieldErrors({});
      setMode('form');
    } catch {
      setError('Failed to load that asset schedule.');
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (schedule: { id: number }) => {
    setLoading(true);
    try {
      setSelected(await getAssetSchedule(schedule.id));
      setMode('view');
    } catch {
      setError('Failed to load that asset schedule.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this asset schedule? This cannot be undone.')) return;
    await deleteAssetSchedule(id);
    load();
  };

  const handleDownload = async (schedule: AssetSchedule) => {
    setDownloadingId(schedule.id);
    try {
      await downloadAssetSchedulePdf(schedule.id, { companyName: schedule.companyName, yearOfClaim: schedule.yearOfClaim });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSave = async () => {
    if (!formData) return;
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      if (selected) {
        await updateAssetSchedule(selected.id, formData);
      } else {
        await createAssetSchedule(formData);
      }
      setMode('list');
      load();
    } catch (err) {
      const apiErr = err as ApiValidationError;
      const backendErrors = apiErr?.response?.data?.errors;
      const backendMessage = apiErr?.response?.data?.message;

      setFieldErrors(backendErrors ?? {});
      setError(
        backendMessage ||
          'Failed to save asset schedule. Please check the form and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Looks up the first backend validation message for a schedule-level
  // field (e.g. "year_of_claim").
  const fieldError = (key: string): string | undefined => fieldErrors[key]?.[0];

  // Looks up the first backend validation message for an item-level field,
  // matching Laravel's "items.{index}.{field}" key format.
  const itemFieldError = (index: number, field: string): string | undefined =>
    fieldErrors[`items.${index}.${field}`]?.[0];

  // Updated: Auto-calculate disallowance as absolute difference, and
  // auto-suggest a category from the description as the evaluator types
  // (unless they've manually set a category on this row already).
  const updateItem = (index: number, field: keyof AssetScheduleItem, value: string) => {
    const numeric = ['amountClaimed', 'amountApproved', 'disallowance'].includes(field);
    let parsedValue = numeric ? Number(value) || 0 : value;

    if (field === 'category') {
      setCategoryTouched((prev) => new Set(prev).add(index));
    }

    setFormData((prev) => {
      if (!prev) return prev;

      const updatedItems = prev.items.map((it, i) => {
        if (i !== index) return it;

        let updatedItem = { ...it, [field]: parsedValue };

        // If amountClaimed or amountApproved changed, auto-calculate disallowance
        if (field === 'amountClaimed' || field === 'amountApproved') {
          const claimed = field === 'amountClaimed' ? parsedValue : (it.amountClaimed || 0);
          const approved = field === 'amountApproved' ? parsedValue : (it.amountApproved || 0);
          // Disallowance = absolute difference between claimed and approved
          updatedItem.disallowance = Math.abs(claimed - approved);
        }

        // Auto-suggest a category from the description, unless the
        // evaluator has already set one manually for this row.
        if (field === 'description' && !categoryTouched.has(index)) {
          const guess = classifyAssetCategory(String(parsedValue));
          if (guess) {
            updatedItem.category = guess;
          }
        }

        return updatedItem;
      });

      return { ...prev, items: updatedItems };
    });
  };

  const addItem = () => {
    setFormData((prev) => (prev ? { ...prev, items: [...prev.items, emptyAssetScheduleItem()] } : prev));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => (prev ? { ...prev, items: prev.items.filter((_, i) => i !== index) } : prev));
    // Re-index categoryTouched: drop the removed row, shift every index
    // after it down by one so remaining rows still map to the right entry.
    setCategoryTouched((prev) => {
      const next = new Set<number>();
      prev.forEach((i) => {
        if (i < index) next.add(i);
        else if (i > index) next.add(i - 1);
      });
      return next;
    });
  };

  if (!company) return null;

  const formTotals = formData?.items.reduce(
    (acc, i) => ({
      claimed: acc.claimed + (Number(i.amountClaimed) || 0),
      approved: acc.approved + (Number(i.amountApproved) || 0),
      disallowance: acc.disallowance + (Number(i.disallowance) || 0),
    }),
    { claimed: 0, approved: 0, disallowance: 0 }
  );

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        {mode === 'list' && (
          <>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
                mb: 2,
              }}
            >
              <Typography variant="h5">Asset Schedules — {company.companyName}</Typography>
              <Can permission="asset-schedules.manage">
                <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
                  New Asset Schedule
                </Button>
              </Can>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Step 1 of the workflow — capture the company's claimed vs. approved asset figures for a
              year before moving on to Evaluation.
            </Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>
            ) : (
              <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Year</TableCell>
                      <TableCell>NICE No</TableCell>
                      <TableCell align="right">Total Claimed (N)</TableCell>
                      <TableCell align="right">Total Approved (N)</TableCell>
                      <TableCell>Final Brief?</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {schedules.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Typography color="text.secondary">No asset schedules yet for this company.</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                    {schedules.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{s.yearOfClaim}</TableCell>
                        <TableCell>{s.niceNo || 'N/A'}</TableCell>
                        <TableCell align="right">{currency(s.totalClaimed)}</TableCell>
                        <TableCell align="right">{currency(s.totalApproved)}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={s.finalBriefExists ? 'Created' : 'Not yet'}
                            color={s.finalBriefExists ? 'success' : 'default'}
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" color="primary" onClick={() => handleView(s)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                          <Can permission="asset-schedules.manage">
                            <IconButton size="small" color="secondary" onClick={() => handleEdit(s)}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Can>
                          <IconButton
                            size="small" color="primary" onClick={() => handleDownload(s)}
                            disabled={downloadingId === s.id}
                          >
                            {downloadingId === s.id ? <CircularProgress size={16} /> : <PictureAsPdf fontSize="small" />}
                          </IconButton>
                          <Can permission="asset-schedules.delete">
                            <IconButton size="small" color="error" onClick={() => handleDelete(s.id)}>
                              <Delete fontSize="small" />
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

        {mode === 'form' && formData && (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <IconButton onClick={() => setMode('list')} sx={{ mr: 1 }}><ArrowBack /></IconButton>
              <Typography variant="h5">{selected ? 'Edit' : 'New'} Asset Schedule — {company.companyName}</Typography>
            </Box>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth required label="Year of Claim"
                  value={formData.yearOfClaim}
                  onChange={(e) => setFormData({ ...formData, yearOfClaim: e.target.value })}
                  error={!!fieldError('year_of_claim')}
                  helperText={fieldError('year_of_claim')}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth type="date" label="Date of Inspection" InputLabelProps={{ shrink: true }}
                  value={formData.dateOfInspection}
                  onChange={(e) => setFormData({ ...formData, dateOfInspection: e.target.value })}
                  error={!!fieldError('date_of_inspection')}
                  helperText={fieldError('date_of_inspection')}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth label="NICE No"
                  value={formData.niceNo}
                  onChange={(e) => setFormData({ ...formData, niceNo: e.target.value })}
                  error={!!fieldError('nice_no')}
                  helperText={fieldError('nice_no')}
                />
              </Grid>
              <Grid item xs={6} sm={1.5}>
                <TextField
                  fullWidth type="date" label="Period From" InputLabelProps={{ shrink: true }}
                  value={formData.periodFrom}
                  onChange={(e) => setFormData({ ...formData, periodFrom: e.target.value })}
                  error={!!fieldError('period_from')}
                  helperText={fieldError('period_from')}
                />
              </Grid>
              <Grid item xs={6} sm={1.5}>
                <TextField
                  fullWidth type="date" label="Period To" InputLabelProps={{ shrink: true }}
                  value={formData.periodTo}
                  onChange={(e) => setFormData({ ...formData, periodTo: e.target.value })}
                  error={!!fieldError('period_to')}
                  helperText={fieldError('period_to')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth label="Nature of Business"
                  value={formData.natureOfBusiness}
                  onChange={(e) => setFormData({ ...formData, natureOfBusiness: e.target.value })}
                  error={!!fieldError('nature_of_business')}
                  helperText={fieldError('nature_of_business')}
                />
              </Grid>
            </Grid>

            <TableContainer sx={{ mt: 3, overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 150 }}>Category</TableCell>
                    <TableCell sx={{ width: 110 }}>Location</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell sx={{ width: 70 }}>Year</TableCell>
                    <TableCell align="right" sx={{ width: 110 }}>Claimed (N)</TableCell>
                    <TableCell align="right" sx={{ width: 110 }}>Approved (N)</TableCell>
                    <TableCell align="right" sx={{ width: 100 }}>Disallowance</TableCell>
                    <TableCell sx={{ width: 110 }}>Remark</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {formData.items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <TextField
                          fullWidth select size="small" variant="standard"
                          SelectProps={{ native: true }}
                          value={item.category || ''}
                          onChange={(e) => updateItem(i, 'category', e.target.value)}
                          error={!!itemFieldError(i, 'category')}
                          helperText={itemFieldError(i, 'category')}
                        >
                          <option value="" />
                          {ASSET_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth size="small" variant="standard"
                          value={item.location} onChange={(e) => updateItem(i, 'location', e.target.value)}
                          error={!!itemFieldError(i, 'location')}
                          helperText={itemFieldError(i, 'location')}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth size="small" variant="standard"
                          value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)}
                          error={!!itemFieldError(i, 'description')}
                          helperText={itemFieldError(i, 'description')}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth size="small" variant="standard"
                          value={item.year} onChange={(e) => updateItem(i, 'year', e.target.value)}
                          error={!!itemFieldError(i, 'year')}
                          helperText={itemFieldError(i, 'year')}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <TextField
                          fullWidth size="small" variant="standard" type="number"
                          inputProps={{ style: { textAlign: 'right' } }}
                          value={item.amountClaimed} onChange={(e) => updateItem(i, 'amountClaimed', e.target.value)}
                          error={!!itemFieldError(i, 'amount_claimed')}
                          helperText={itemFieldError(i, 'amount_claimed')}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <TextField
                          fullWidth size="small" variant="standard" type="number"
                          inputProps={{ style: { textAlign: 'right' } }}
                          value={item.amountApproved} onChange={(e) => updateItem(i, 'amountApproved', e.target.value)}
                          error={!!itemFieldError(i, 'amount_approved')}
                          helperText={itemFieldError(i, 'amount_approved')}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <TextField
                          fullWidth size="small" variant="standard" type="number"
                          inputProps={{ style: { textAlign: 'right' } }}
                          value={item.disallowance}
                          InputProps={{ readOnly: true }}
                          onChange={(e) => updateItem(i, 'disallowance', e.target.value)}
                          sx={{ backgroundColor: 'action.hover', borderRadius: 0 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth size="small" variant="standard"
                          value={item.remark} onChange={(e) => updateItem(i, 'remark', e.target.value)}
                          error={!!itemFieldError(i, 'remark')}
                          helperText={itemFieldError(i, 'remark')}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => removeItem(i)} disabled={formData.items.length === 1}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {formTotals && (
                    <TableRow>
                      <TableCell colSpan={4}><strong>TOTAL</strong></TableCell>
                      <TableCell align="right"><strong>{currency(formTotals.claimed)}</strong></TableCell>
                      <TableCell align="right"><strong>{currency(formTotals.approved)}</strong></TableCell>
                      <TableCell align="right"><strong>{currency(formTotals.disallowance)}</strong></TableCell>
                      <TableCell colSpan={2} />
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Button startIcon={<Add />} onClick={addItem} sx={{ mt: 1 }}>Add Line Item</Button>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
              <Button onClick={() => setMode('list')} disabled={saving}>Cancel</Button>
              <Button onClick={handleSave} variant="contained" disabled={saving}>
                {saving ? 'Saving...' : 'Save Asset Schedule'}
              </Button>
            </Box>
          </>
        )}

        {mode === 'view' && selected && (
          <>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
                mb: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={() => setMode('list')} sx={{ mr: 1 }}><ArrowBack /></IconButton>
                <Typography variant="h5">Asset Schedule — {selected.yearOfClaim}</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Can permission="asset-schedules.manage">
                  <Button variant="outlined" startIcon={<Edit />} onClick={() => handleEdit(selected)}>Edit</Button>
                </Can>
                <Button
                  variant="contained"
                  startIcon={downloadingId === selected.id ? <CircularProgress size={18} color="inherit" /> : <PictureAsPdf />}
                  onClick={() => handleDownload(selected)}
                  disabled={downloadingId === selected.id}
                >
                  Download PDF
                </Button>
              </Box>
            </Box>

            <Typography sx={{ mb: 2 }}>
              NICE No: {selected.niceNo || 'N/A'} &nbsp;|&nbsp; Nature of Business: {selected.natureOfBusiness || 'N/A'}
            </Typography>

            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Claimed (N)</TableCell>
                    <TableCell align="right">Approved (N)</TableCell>
                    <TableCell align="right">Disallowance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selected.items.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell>{i.category}</TableCell>
                      <TableCell>{i.location}</TableCell>
                      <TableCell>{i.description}</TableCell>
                      <TableCell align="right">{currency(i.amountClaimed)}</TableCell>
                      <TableCell align="right">{currency(i.amountApproved)}</TableCell>
                      <TableCell align="right">{currency(i.disallowance)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3}><strong>TOTAL</strong></TableCell>
                    <TableCell align="right"><strong>{currency(selected.totalClaimed)}</strong></TableCell>
                    <TableCell align="right"><strong>{currency(selected.totalApproved)}</strong></TableCell>
                    <TableCell align="right"><strong>{currency(selected.totalDisallowance)}</strong></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Box sx={{ mt: 3, textAlign: 'right' }}>
              <Button onClick={() => setMode('list')}>Back to list</Button>
            </Box>
          </>
        )}
      </Box>
    </Modal>
  );
};

export default AssetScheduleModal;