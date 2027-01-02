'use client';

import React, { useEffect, useState } from 'react';
import {
  Modal, Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Button, CircularProgress, TextField, Grid, Chip, Alert,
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
import { ASSET_TAXONOMY, suggestClassification } from '../../utils/assetCategories';
import Can from '../../components/auth/Can';
import NumberField from './NumberField';

const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '100%', sm: '95%' },
  height: { xs: '100%', sm: 'auto' },
  maxWidth: { xs: '100%', sm: 1100 },
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: { xs: 2, sm: 4 },
  borderRadius: { xs: 0, sm: 2 },
  maxHeight: { xs: '100%', sm: '90vh' },
  overflowY: 'auto' as const,
};

const currency = (v: number) =>
  (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: 41 }, (_, i) => String(thisYear + 1 - i));

// Month and year picker holding "YYYY-MM". Two selects, because not every browser has a month input.
const MonthYearField = ({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) => {
  const [year = '', month = ''] = (value || '').split('-');
  const update = (y: string, m: string) => onChange(y || m ? `${y}-${m}` : '');

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <TextField
        fullWidth select label={`${label} month`} SelectProps={{ native: true }} InputLabelProps={{ shrink: true }}
        value={month} onChange={(e) => update(year, e.target.value)}
        error={!!error} helperText={error}
      >
        <option value="" />
        {MONTHS.map((name, i) => (
          <option key={name} value={String(i + 1).padStart(2, '0')}>{name}</option>
        ))}
      </TextField>
      <TextField
        fullWidth select label={`${label} year`} SelectProps={{ native: true }} InputLabelProps={{ shrink: true }}
        value={year} onChange={(e) => update(e.target.value, month)}
        error={!!error}
      >
        <option value="" />
        {(year && !YEARS.includes(year) ? [year, ...YEARS] : YEARS).map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </TextField>
    </Box>
  );
};

const classification = (i: AssetScheduleItem) =>
  [i.category, i.expenditureType, i.assetClass].filter(Boolean).join(' / ');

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

// Shape of a Laravel validation error response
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

  // Field-level validation errors, keyed as Laravel sends them (e.g. "items.0.category")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Rows whose category was picked by hand (or loaded), so suggestions never overwrite them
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
        dateOfInspection: full.dateOfInspection || '',
        niceNo: full.niceNo || '',
        periodFrom: full.periodFrom || '',
        periodTo: full.periodTo || '',
        natureOfBusiness: full.natureOfBusiness || '',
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
      setFieldErrors(apiErr?.response?.data?.errors ?? {});
      setError(
        apiErr?.response?.data?.message ||
          'Failed to save asset schedule. Please check the form and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (key: string): string | undefined => fieldErrors[key]?.[0];

  const itemFieldError = (index: number, field: string): string | undefined =>
    fieldErrors[`items.${index}.${field}`]?.[0];

  // Auto-calculates disallowance as the absolute difference, and suggests a
  // classification from the description (unless one was picked manually).
  const updateItem = (index: number, field: keyof AssetScheduleItem, value: string) => {
    const numeric = ['amountClaimed', 'amountApproved', 'disallowance'].includes(field);
    const parsedValue = numeric ? Number(value) || 0 : value;

    if (field === 'category') {
      setCategoryTouched((prev) => new Set(prev).add(index));
    }

    setFormData((prev) => {
      if (!prev) return prev;

      const updatedItems = prev.items.map((it, i) => {
        if (i !== index) return it;

        let updatedItem = { ...it, [field]: parsedValue } as AssetScheduleItem;

        // A change higher up the classification clears what sits below it
        if (field === 'category') updatedItem = { ...updatedItem, expenditureType: '', assetClass: '' };
        if (field === 'expenditureType') updatedItem.assetClass = '';

        if (field === 'amountClaimed' || field === 'amountApproved') {
          updatedItem.disallowance = Math.abs((updatedItem.amountClaimed || 0) - (updatedItem.amountApproved || 0));
        }

        if (field === 'description' && !categoryTouched.has(index)) {
          const guess = suggestClassification(value);
          if (guess) updatedItem = { ...updatedItem, ...guess };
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
    // Re-index the touched rows after removing one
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

  const classSelect = (
    index: number,
    field: 'category' | 'expenditureType' | 'assetClass',
    errorKey: string,
    placeholder: string,
    value: string,
    options: string[]
  ) => (
    <TextField
      fullWidth select size="small" variant="standard"
      SelectProps={{ native: true }}
      value={value || ''}
      onChange={(e) => updateItem(index, field, e.target.value)}
      error={!!itemFieldError(index, errorKey)}
      helperText={itemFieldError(index, errorKey)}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </TextField>
  );

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        {mode === 'list' && (
          <>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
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
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth required label="Year of Claim"
                  value={formData.yearOfClaim}
                  onChange={(e) => setFormData({ ...formData, yearOfClaim: e.target.value })}
                  error={!!fieldError('year_of_claim')}
                  helperText={fieldError('year_of_claim')}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth type="date" label="Date of Inspection" InputLabelProps={{ shrink: true }}
                  value={formData.dateOfInspection}
                  onChange={(e) => setFormData({ ...formData, dateOfInspection: e.target.value })}
                  error={!!fieldError('date_of_inspection')}
                  helperText={fieldError('date_of_inspection')}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth label="NICE No"
                  value={formData.niceNo}
                  onChange={(e) => setFormData({ ...formData, niceNo: e.target.value })}
                  error={!!fieldError('nice_no')}
                  helperText={fieldError('nice_no')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <MonthYearField
                  label="Financial year (from)"
                  value={formData.periodFrom}
                  onChange={(v) => setFormData({ ...formData, periodFrom: v })}
                  error={fieldError('period_from')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <MonthYearField
                  label="Financial year (to)"
                  value={formData.periodTo}
                  onChange={(v) => setFormData({ ...formData, periodTo: v })}
                  error={fieldError('period_to')}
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
              <Table size="small" sx={{ minWidth: 1000 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 230 }}>Category</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell sx={{ width: 90 }}>Source</TableCell>
                    <TableCell align="right" sx={{ width: 120 }}>Claimed (N)</TableCell>
                    <TableCell align="right" sx={{ width: 120 }}>Approved (N)</TableCell>
                    <TableCell align="right" sx={{ width: 100 }}>Disallowance</TableCell>
                    <TableCell sx={{ width: 110 }}>Remark</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {formData.items.map((item, i) => {
                    const types = ASSET_TAXONOMY[item.category] ?? {};
                    const classes = types[item.expenditureType] ?? [];

                    return (
                      <TableRow key={i} sx={{ verticalAlign: 'top' }}>
                        <TableCell>
                          {classSelect(i, 'category', 'category', 'Select category', item.category, Object.keys(ASSET_TAXONOMY))}
                          {item.category &&
                            classSelect(i, 'expenditureType', 'expenditure_type', 'Select expenditure', item.expenditureType, Object.keys(types))}
                          {classes.length > 0 &&
                            classSelect(i, 'assetClass', 'asset_class', 'Select class', item.assetClass, classes)}
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth multiline size="small" variant="standard"
                            value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)}
                            error={!!itemFieldError(i, 'description')}
                            helperText={itemFieldError(i, 'description')}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth select size="small" variant="standard" SelectProps={{ native: true }}
                            value={item.source} onChange={(e) => updateItem(i, 'source', e.target.value)}
                          >
                            <option value="Local">Local</option>
                            <option value="Foreign">Foreign</option>
                          </TextField>
                        </TableCell>
                        <TableCell align="right">
                          <NumberField
                            fullWidth size="small" variant="standard"
                            inputProps={{ style: { textAlign: 'right' } }}
                            value={item.amountClaimed} onValueChange={(v) => updateItem(i, 'amountClaimed', v)}
                            error={!!itemFieldError(i, 'amount_claimed')}
                            helperText={itemFieldError(i, 'amount_claimed')}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <NumberField
                            fullWidth size="small" variant="standard"
                            inputProps={{ style: { textAlign: 'right' } }}
                            value={item.amountApproved} onValueChange={(v) => updateItem(i, 'amountApproved', v)}
                            error={!!itemFieldError(i, 'amount_approved')}
                            helperText={itemFieldError(i, 'amount_approved')}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <NumberField
                            fullWidth size="small" variant="standard"
                            inputProps={{ style: { textAlign: 'right' } }}
                            value={item.disallowance}
                            onValueChange={() => {}}
                            InputProps={{ readOnly: true }}
                            sx={{ backgroundColor: 'action.hover', borderRadius: 0 }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            fullWidth size="small" variant="standard"
                            value={item.remark || ''} onChange={(e) => updateItem(i, 'remark', e.target.value)}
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
                    );
                  })}
                  {formTotals && (
                    <TableRow>
                      <TableCell colSpan={3}><strong>TOTAL</strong></TableCell>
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
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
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
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Claimed (N)</TableCell>
                    <TableCell align="right">Approved (N)</TableCell>
                    <TableCell align="right">Disallowance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selected.items.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell>{classification(i)}</TableCell>
                      <TableCell>{i.description}</TableCell>
                      <TableCell align="right">{currency(i.amountClaimed)}</TableCell>
                      <TableCell align="right">{currency(i.amountApproved)}</TableCell>
                      <TableCell align="right">{currency(i.disallowance)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={2}><strong>TOTAL</strong></TableCell>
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