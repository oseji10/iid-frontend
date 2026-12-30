'use client';

import React, { useEffect, useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  Chip,
  CircularProgress,
  TextField,
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from '@mui/material';
import {
  Inventory,
  Assessment,
  Description,
  CheckCircle,
  RadioButtonUnchecked,
} from '@mui/icons-material';
import api from '../../../src/app/utils/api';
import AssetScheduleModal from './AssetScheduleModal';
import EvaluationsModal from './EvaluationModal';
import FinalBriefsModal from './final-briefs/FinalBriefsModal';

const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '95%',
  maxWidth: 640,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto' as const,
};

type CompanyRef = {
  companyId: number;
  companyName?: string;
  fileNumber?: string | null;
};

type Props = {
  open: boolean;
  company: CompanyRef | null;
  onClose: () => void;
  onFileNumberAssigned?: (companyId: number, fileNumber: string) => void;
};

/** Which parts of the workflow are finished for this company */
type WorkflowStatus = {
  hasFileNumber: boolean;
  hasAssetSchedule: boolean;
  hasEvaluation: boolean;
  hasFinalBrief: boolean;
};

const CompanyWorkflowModal: React.FC<Props> = ({
  open,
  company,
  onClose,
  onFileNumberAssigned,
}) => {
  const [fileNumber, setFileNumber] = useState<string | null | undefined>(
    company?.fileNumber
  );
  const [manualFileNumber, setManualFileNumber] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [assetScheduleOpen, setAssetScheduleOpen] = useState(false);
  const [evaluationsOpen, setEvaluationsOpen] = useState(false);
  const [finalBriefsOpen, setFinalBriefsOpen] = useState(false);

  // Track real completion status
  const [status, setStatus] = useState<WorkflowStatus>({
    hasFileNumber: !!company?.fileNumber,
    hasAssetSchedule: false,
    hasEvaluation: false,
    hasFinalBrief: false,
  });

  // Pulled out of the effect so it can be called again any time we suspect
  // something changed on the server (e.g. a child modal was just closed),
  // not just when this modal first opens.
  const fetchStatus = async () => {
    if (!company) return;
    try {
      const { data } = await api.get(`/companies/${company.companyId}/workflow-status`);
      setStatus({
        hasFileNumber: !!company.fileNumber,
        hasAssetSchedule: data.data.hasAssetSchedule ?? false,
        hasEvaluation: data.data.hasEvaluation ?? false,
        hasFinalBrief: data.data.hasFinalBrief ?? false,
      });
    } catch {
      // If the endpoint doesn't exist yet, leave status as-is
    }
  };

  // Fetch workflow status whenever the modal opens or company changes
  useEffect(() => {
    setFileNumber(company?.fileNumber);
    setManualFileNumber('');
    setError(null);

    const initial: WorkflowStatus = {
      hasFileNumber: !!company?.fileNumber,
      hasAssetSchedule: false,
      hasEvaluation: false,
      hasFinalBrief: false,
    };
    setStatus(initial);

    if (!company || !open) return;

    fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, company?.companyId, company?.fileNumber]);

  const assignFileNumber = async (specific?: string) => {
    if (!company) return;
    setAssigning(true);
    setError(null);
    try {
      const { data } = await api.post(
        `/companies/${company.companyId}/file-number`,
        { file_number: specific || undefined }
      );
      const assigned = data.data.fileNumber as string;
      setFileNumber(assigned);
      setStatus((s) => ({ ...s, hasFileNumber: true }));
      onFileNumberAssigned?.(company.companyId, assigned);
    } catch (err) {
      setError(
        'Failed to assign a file number. It may already be in use — try a different value.'
      );
    } finally {
      setAssigning(false);
    }
  };

  // Callbacks that child modals can call when they create something.
  // These give an instant UI update; the onClose refetch below is the
  // safety net that keeps things correct even if a child modal doesn't
  // call these (or the user just closes it after saving).
  const markAssetScheduleDone = () => setStatus((s) => ({ ...s, hasAssetSchedule: true }));
  const markEvaluationDone = () => setStatus((s) => ({ ...s, hasEvaluation: true }));
  const markFinalBriefDone = () => setStatus((s) => ({ ...s, hasFinalBrief: true }));

  if (!company) return null;

  const steps = [
    { key: 'fileNumber', label: 'File Number', completed: status.hasFileNumber },
    { key: 'assetSchedule', label: 'Asset Schedule', completed: status.hasAssetSchedule },
    { key: 'evaluation', label: 'Evaluation', completed: status.hasEvaluation },
    { key: 'finalBrief', label: 'Final Brief, Certificate & Issuance Letter', completed: status.hasFinalBrief },
  ] as const;

  // Active step = first step that is NOT completed (used only to color the
  // connector/icons — every step's content stays visible regardless, see
  // active={true} on each <Step> below).
  const activeStep = steps.findIndex((s) => !s.completed);
  const resolvedActiveStep = activeStep === -1 ? steps.length - 1 : activeStep;

  const stepIcon = (completed: boolean, enabled: boolean) =>
    completed ? (
      <CheckCircle color="success" />
    ) : (
      <RadioButtonUnchecked color={enabled ? 'action' : 'disabled'} />
    );

  return (
    <>
      <Modal open={open} onClose={onClose}>
        <Box sx={modalStyle}>
          <Typography variant="h5" gutterBottom>
            Compliance Workflow — {company.companyName}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Work through these in order. Certificate and Issuance Letter are generated from inside
            a Final Brief once one exists — open Final Briefs at the end to reach them.
          </Typography>

          {error && (
            <Typography color="error" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}

          <Stepper
            orientation="vertical"
            activeStep={resolvedActiveStep}
            nonLinear
          >
            {/* Step 0: File Number */}
            <Step active completed={status.hasFileNumber}>
              <StepLabel icon={stepIcon(status.hasFileNumber, true)}>
                File Number
              </StepLabel>
              <StepContent>
                {status.hasFileNumber ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Typography>This company's file number:</Typography>
                    <Chip label={fileNumber} color="primary" />
                  </Box>
                ) : (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Needed before an acceptance reference can be generated for this company.
                      Auto-generate the next one, or enter their existing paper-file number.
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <TextField
                        size="small"
                        label="Specific file number (optional)"
                        value={manualFileNumber}
                        onChange={(e) => setManualFileNumber(e.target.value)}
                      />
                      <Button
                        variant="contained"
                        disabled={assigning}
                        onClick={() => assignFileNumber(manualFileNumber || undefined)}
                        startIcon={
                          assigning ? (
                            <CircularProgress size={16} color="inherit" />
                          ) : undefined
                        }
                      >
                        {manualFileNumber ? 'Set File Number' : 'Auto-Generate'}
                      </Button>
                    </Box>
                  </Box>
                )}
              </StepContent>
            </Step>

            {/* Step 1: Asset Schedule */}
            <Step active completed={status.hasAssetSchedule}>
              <StepLabel
                icon={stepIcon(status.hasAssetSchedule, status.hasFileNumber)}
              >
                Asset Schedule
              </StepLabel>
              <StepContent>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Capture the company's claimed vs. approved asset figures for a claim year.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => setAssetScheduleOpen(true)}
                  disabled={!status.hasFileNumber}
                >
                  {status.hasAssetSchedule ? 'Manage Asset Schedules' : 'Open Asset Schedules'}
                </Button>
              </StepContent>
            </Step>

            {/* Step 2: Evaluation */}
            <Step active completed={status.hasEvaluation}>
              <StepLabel
                icon={stepIcon(status.hasEvaluation, status.hasAssetSchedule)}
              >
                Evaluation
              </StepLabel>
              <StepContent>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Record the assessed/recommended cost-centre breakdown and disallowance, then
                  push it into a Final Brief.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => setEvaluationsOpen(true)}
                  disabled={!status.hasAssetSchedule}
                >
                  Open Evaluations
                </Button>
              </StepContent>
            </Step>

            {/* Step 3: Final Brief -> Certificate / Issuance Letter */}
            <Step active completed={status.hasFinalBrief}>
              <StepLabel
                icon={stepIcon(status.hasFinalBrief, status.hasEvaluation)}
              >
                Final Brief, Certificate &amp; Issuance Letter
              </StepLabel>
              <StepContent>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Review/complete the Final Brief, then use its Certificate and Issuance Letter
                  buttons to generate the final documents.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => setFinalBriefsOpen(true)}
                  disabled={!status.hasEvaluation}
                  title={!status.hasEvaluation ? 'Complete an evaluation first' : undefined}
                >
                  Open Final Briefs
                </Button>
              </StepContent>
            </Step>
          </Stepper>

          <Box sx={{ mt: 3, textAlign: 'right' }}>
            <Button onClick={onClose}>Close</Button>
          </Box>
        </Box>
      </Modal>

      <AssetScheduleModal
        open={assetScheduleOpen}
        company={company}
        onClose={() => {
          setAssetScheduleOpen(false);
          // Optimistically unlock Evaluation the moment this modal closes,
          // so the button enables instantly instead of waiting on a
          // network round-trip (or silently staying stuck if that request
          // fails or the endpoint isn't ready yet).
          markAssetScheduleDone();
          // Still reconcile with the server in the background in case the
          // user closed without actually saving anything.
          fetchStatus();
        }}
        // If AssetScheduleModal supports a save callback, wire it too for
        // an even more precise update:
        // onSaved={markAssetScheduleDone}
      />
      <EvaluationsModal
        open={evaluationsOpen}
        company={company}
        onClose={() => {
          setEvaluationsOpen(false);
          fetchStatus();
        }}
        // onSaved={markEvaluationDone}
      />
      <FinalBriefsModal
        open={finalBriefsOpen}
        company={company}
        onClose={() => {
          setFinalBriefsOpen(false);
          fetchStatus();
        }}
        // onSaved={markFinalBriefDone}
      />
    </>
  );
};

export default CompanyWorkflowModal;