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
  Divider,
  TextField,
  Grid,
  Chip,
  Menu,
  MenuItem,
} from '@mui/material';
import { Visibility, Edit, Delete, Add, ArrowBack, Sync } from '@mui/icons-material';
import {
  Evaluation,
  EvaluationFormData,
  EvaluationYear,
  EvaluationCostCentre,
  emptyEvaluation,
  emptyEvaluationYear,
} from '../../types/Evaluation';
import {
  getEvaluations,
  getEvaluation,
  createEvaluation,
  updateEvaluation,
  deleteEvaluation,
  pushEvaluationToFinalBriefs,
  PushResult,
} from '../../../services/Evaluations';

import { getAssetSchedules } from '../../../services/AssetSchedules'; // adjust path
import { generateEvaluationDraft } from '../../../services/Evaluations';
import Can from '../../components/auth/Can';


const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95%',
  maxWidth: 950,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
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

const EvaluationsModal: React.FC<Props> = ({ open, company, onClose, initialMode = 'list', recordId = null }) => {
  const [mode, setMode] = useState<Mode>('list');
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [selected, setSelected] = useState<Evaluation | null>(null);
  const [formData, setFormData] = useState<EvaluationFormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pushingId, setPushingId] = useState<number | null>(null);
  const [pushResult, setPushResult] = useState<PushResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [assetSchedules, setAssetSchedules] = useState<{ id: number; yearOfClaim: string }[]>([]);
const [generating, setGenerating] = useState(false);
const [scheduleMenuAnchor, setScheduleMenuAnchor] = useState<HTMLElement | null>(null);



useEffect(() => {
  if (open && company) {
    setMode('list');
    setError(null);
    setPushResult(null);
    loadEvaluations();
    getAssetSchedules(company.companyId).then(setAssetSchedules).catch(() => {});

      // Jump to the requested record
      if (initialMode === 'create') handleCreate();
      else if (initialMode === 'edit' && recordId) handleEdit({ id: recordId });
      else if (initialMode === 'view' && recordId) handleView({ id: recordId });
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [open, company?.companyId, initialMode, recordId]);

const handleGenerateFromAssetSchedule = async (assetScheduleId: number) => {
  if (!company) return;
  setGenerating(true);
  setError(null);
  try {
    const draft = await generateEvaluationDraft(assetScheduleId);
    setFormData({ ...draft, companyId: company.companyId });
    setSelected(null);
    setMode('form');
  } catch {
    setError('Failed to generate a draft from that asset schedule.');
  } finally {
    setGenerating(false);
  }
};

  const loadEvaluations = async () => {
    if (!company) return;
    setLoading(true);
    try {
      setEvaluations(await getEvaluations(company.companyId));
    } catch (err) {
      setError('Failed to load evaluations.');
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
    setFormData(emptyEvaluation(company.companyId));
    setSelected(null);
    setMode('form');
  };

  const handleEdit = async (evaluation: { id: number }) => {
    setLoading(true);
    try {
      const full = await getEvaluation(evaluation.id);
      setSelected(full);
      setFormData({
        companyId: full.companyId,
        referenceNote: full.referenceNote,
        evaluationDate: full.evaluationDate,
        preparedBy: full.preparedBy,
        years: full.years,
      });
      setMode('form');
    } catch {
      setError('Failed to load that evaluation.');
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (evaluation: { id: number }) => {
    setLoading(true);
    try {
      setSelected(await getEvaluation(evaluation.id));
      setPushResult(null);
      setMode('view');
    } catch {
      setError('Failed to load that evaluation.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this evaluation? This cannot be undone.')) return;
    await deleteEvaluation(id);
    loadEvaluations();
  };

  const handlePush = async (id: number) => {
    setPushingId(id);
    setError(null);
    try {
      const result = await pushEvaluationToFinalBriefs(id);
      setPushResult(result);
    } catch (err) {
      setError('Failed to push this evaluation into Final Briefs.');
    } finally {
      setPushingId(null);
    }
  };

  const handleSave = async () => {
    if (!formData) return;
    setSaving(true);
    setError(null);
    try {
      if (selected) {
        await updateEvaluation(selected.id, formData);
      } else {
        await createEvaluation(formData);
      }
      setMode('list');
      loadEvaluations();
    } catch (err) {
      setError('Failed to save evaluation. Please check the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  // --- form helpers ---
  const updateYear = (index: number, patch: Partial<EvaluationYear>) => {
    setFormData((prev) =>
      prev
        ? { ...prev, years: prev.years.map((y, i) => (i === index ? { ...y, ...patch } : y)) }
        : prev
    );
  };

  const updateCostCentre = (
    yearIndex: number,
    ccIndex: number,
    field: keyof EvaluationCostCentre,
    value: string
  ) => {
    setFormData((prev) => {
      if (!prev) return prev;
      const years = prev.years.map((y, i) => {
        if (i !== yearIndex) return y;
        const costCentres = y.costCentres.map((cc, j) =>
          j === ccIndex
            ? { ...cc, [field]: field === 'costCentreName' ? value : Number(value) || 0 }
            : cc
        );
        return { ...y, costCentres };
      });
      return { ...prev, years };
    });
  };

  const addYear = () => {
    setFormData((prev) => (prev ? { ...prev, years: [...prev.years, emptyEvaluationYear()] } : prev));
  };

  const removeYear = (index: number) => {
    setFormData((prev) => (prev ? { ...prev, years: prev.years.filter((_, i) => i !== index) } : prev));
  };

  if (!company) return null;

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        {mode === 'list' && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">Evaluations — {company.companyName}</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {assetSchedules.length > 0 && (
                  <Can permission="evaluations.manage">
                    <Button
                      variant="outlined"
                      disabled={generating}
                      onClick={(e) =>
                        assetSchedules.length === 1
                          ? handleGenerateFromAssetSchedule(assetSchedules[0].id)
                          : setScheduleMenuAnchor(e.currentTarget)
                      }
                    >
                      {generating ? 'Generating...' : 'Generate from Asset Schedule'}
                    </Button>
                  </Can>
                )}
                <Menu
                  open={!!scheduleMenuAnchor}
                  anchorEl={scheduleMenuAnchor}
                  onClose={() => setScheduleMenuAnchor(null)}
                >
                  {assetSchedules.map((s) => (
                    <MenuItem
                      key={s.id}
                      onClick={() => {
                        setScheduleMenuAnchor(null);
                        handleGenerateFromAssetSchedule(s.id);
                      }}
                    >
                      {s.yearOfClaim} asset schedule
                    </MenuItem>
                  ))}
                </Menu>
                <Can permission="evaluations.manage">
                  <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
                    New Evaluation
                  </Button>
                </Can>
              </Box>
            </Box>
            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Years Covered</TableCell>
                      <TableCell>Prepared By</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {evaluations.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4}>
                          <Typography color="text.secondary">No evaluations yet for this company.</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                    {evaluations.map((ev) => (
                      <TableRow key={ev.id}>
                        <TableCell>{ev.evaluationDate || 'N/A'}</TableCell>
                        <TableCell>
                          {ev.years.map((y) => (
                            <Chip key={y.year} label={y.year} size="small" sx={{ mr: 0.5 }} />
                          ))}
                        </TableCell>
                        <TableCell>{ev.preparedBy}</TableCell>
                        <TableCell>
                          <IconButton size="small" color="primary" onClick={() => handleView(ev)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                          <Can permission="evaluations.manage">
                            <IconButton size="small" color="secondary" onClick={() => handleEdit(ev)}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Can>
                          <Can permission="evaluations.delete">
                            <IconButton size="small" color="error" onClick={() => handleDelete(ev.id)}>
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
              <Typography variant="h5">{selected ? 'Edit' : 'New'} Evaluation — {company.companyName}</Typography>
            </Box>
            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth type="date" label="Evaluation Date" InputLabelProps={{ shrink: true }}
                  value={formData.evaluationDate}
                  onChange={(e) => setFormData({ ...formData, evaluationDate: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth label="Prepared By"
                  value={formData.preparedBy}
                  onChange={(e) => setFormData({ ...formData, preparedBy: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth label="Reference Note" placeholder="e.g. Yours on page 152 refers"
                  value={formData.referenceNote}
                  onChange={(e) => setFormData({ ...formData, referenceNote: e.target.value })}
                />
              </Grid>
            </Grid>

            {formData.years.map((year, yi) => {
              const yearTotal = year.costCentres.reduce(
                (acc, cc) => ({
                  local: acc.local + (Number(cc.localContentValue) || 0),
                  foreign: acc.foreign + (Number(cc.foreignContentValue) || 0),
                }),
                { local: 0, foreign: 0 }
              );
              return (
                <Box key={yi} sx={{ mt: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <TextField
                      label="Year of Claim" size="small" sx={{ width: 160 }}
                      value={year.year}
                      onChange={(e) => updateYear(yi, { year: e.target.value })}
                    />
                    <IconButton color="error" onClick={() => removeYear(yi)} disabled={formData.years.length === 1}>
                      <Delete />
                    </IconButton>
                  </Box>

                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Cost Centre</TableCell>
                        <TableCell align="right">Local (N)</TableCell>
                        <TableCell align="right">Foreign (N)</TableCell>
                        <TableCell align="right">Total (N)</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {year.costCentres.map((cc, ci) => (
                        <TableRow key={ci}>
                          <TableCell>{cc.costCentreName}</TableCell>
                          <TableCell align="right" sx={{ width: 140 }}>
                            <TextField
                              fullWidth size="small" variant="standard" type="number"
                              inputProps={{ style: { textAlign: 'right' } }}
                              value={cc.localContentValue}
                              onChange={(e) => updateCostCentre(yi, ci, 'localContentValue', e.target.value)}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ width: 140 }}>
                            <TextField
                              fullWidth size="small" variant="standard" type="number"
                              inputProps={{ style: { textAlign: 'right' } }}
                              value={cc.foreignContentValue}
                              onChange={(e) => updateCostCentre(yi, ci, 'foreignContentValue', e.target.value)}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {currency((Number(cc.localContentValue) || 0) + (Number(cc.foreignContentValue) || 0))}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell><strong>TOTAL</strong></TableCell>
                        <TableCell align="right"><strong>{currency(yearTotal.local)}</strong></TableCell>
                        <TableCell align="right"><strong>{currency(yearTotal.foreign)}</strong></TableCell>
                        <TableCell align="right"><strong>{currency(yearTotal.local + yearTotal.foreign)}</strong></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>

                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth size="small" type="number" label="Disallowance (N)"
                        value={year.disallowanceAmount}
                        onChange={(e) => updateYear(yi, { disallowanceAmount: Number(e.target.value) || 0 })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <TextField
                        fullWidth size="small" label="Disallowance Reason"
                        value={year.disallowanceComment}
                        onChange={(e) => updateYear(yi, { disallowanceComment: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </Box>
              );
            })}

            <Button startIcon={<Add />} onClick={addYear} sx={{ mt: 2 }}>Add Another Year</Button>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
              <Button onClick={() => setMode('list')} disabled={saving}>Cancel</Button>
              <Button onClick={handleSave} variant="contained" disabled={saving}>
                {saving ? 'Saving...' : 'Save Evaluation'}
              </Button>
            </Box>
          </>
        )}

        {mode === 'view' && selected && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={() => setMode('list')} sx={{ mr: 1 }}><ArrowBack /></IconButton>
                <Typography variant="h5">Evaluation — {selected.evaluationDate}</Typography>
              </Box>
              <Can permission="evaluations.manage">
                <Button variant="outlined" startIcon={<Edit />} onClick={() => handleEdit(selected)}>Edit</Button>
              </Can>
            </Box>

            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
            {selected.referenceNote && <Typography sx={{ mb: 1 }}><em>{selected.referenceNote}</em></Typography>}
            <Typography sx={{ mb: 2 }}>Prepared by: {selected.preparedBy || 'N/A'}</Typography>

            {selected.years.map((year) => (
              <Box key={year.year} sx={{ mb: 3 }}>
                <Typography variant="h6">{year.year}</Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Cost Centre</TableCell>
                      <TableCell align="right">Local (N)</TableCell>
                      <TableCell align="right">Foreign (N)</TableCell>
                      <TableCell align="right">Total (N)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {year.costCentres.map((cc) => (
                      <TableRow key={cc.id}>
                        <TableCell>{cc.costCentreName}</TableCell>
                        <TableCell align="right">{currency(cc.localContentValue)}</TableCell>
                        <TableCell align="right">{currency(cc.foreignContentValue)}</TableCell>
                        <TableCell align="right">{currency(cc.total || 0)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell><strong>TOTAL</strong></TableCell>
                      <TableCell align="right"><strong>{currency(year.totalLocalContent || 0)}</strong></TableCell>
                      <TableCell align="right"><strong>{currency(year.totalForeignContent || 0)}</strong></TableCell>
                      <TableCell align="right"><strong>{currency(year.grandTotal || 0)}</strong></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <Typography sx={{ mt: 1 }}>
                  Disallowance: N {currency(year.disallowanceAmount)}
                  {year.disallowanceComment && ` — ${year.disallowanceComment}`}
                </Typography>
              </Box>
            ))}

            <Divider sx={{ my: 2 }} />

            <Can permission="evaluations.manage">
              <Button
                variant="contained"
                startIcon={pushingId === selected.id ? <CircularProgress size={18} color="inherit" /> : <Sync />}
                onClick={() => handlePush(selected.id)}
                disabled={pushingId === selected.id}
              >
                Push to Final Briefs
              </Button>
            </Can>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Creates or updates a Final Brief for each year above, using this evaluation's
              cost-centre breakdown and disallowance.
            </Typography>

            {pushResult && (
              <Box sx={{ mt: 2 }}>
                {pushResult.map((r) => (
                  <Chip
                    key={r.year}
                    sx={{ mr: 1, mb: 1 }}
                    color={r.created ? 'success' : 'info'}
                    label={`${r.year}: ${r.created ? 'Final Brief created' : 'Final Brief updated'}`}
                  />
                ))}
              </Box>
            )}

            <Box sx={{ mt: 3, textAlign: 'right' }}>
              <Button onClick={() => setMode('list')}>Back to list</Button>
            </Box>
          </>
        )}
      </Box>
    </Modal>
  );
};

export default EvaluationsModal;