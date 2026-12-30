'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Typography,
  TextField,
  IconButton,
  Modal,
  Box,
  Button,
  TablePagination,
  Grid,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Chip,
} from '@mui/material';
import { Visibility, Edit, Add, Delete, Description } from '@mui/icons-material';
import axios from 'axios';
import FinalBriefsModal from '../../components/final-briefs/FinalBriefsModal';

// Updated Company type to match the new schema
type Company = {
  id?: number;
  companyId: string;
  companyName: string;
  natureOfBusiness: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  companyCity: string;
  LGA: string;
  state: string;
  TIN: string;
  onStockExchange: string;
  dateListedOnSE: string;
  dateOfIncorporation: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
};

// Modal style
const modalStyle = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  maxWidth: 700,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto',
};

// Utility functions
const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// Nigerian states and LGAs
const nigerianStates = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'FCT',
];

const lgaData: Record<string, string[]> = {
  'Abia': [
    'Aba North', 'Aba South', 'Arochukwu', 'Bende', 'Ikwuano', 'Isiala Ngwa North',
    'Isiala Ngwa South', 'Isuikwuato', 'Obi Ngwa', 'Ohafia', 'Osisioma', 'Ugwunagbo',
    'Ukwa East', 'Ukwa West', 'Umuahia North', 'Umuahia South', 'Umu Nneochi',
  ],
  'Adamawa': [
    'Demsa', 'Fufure', 'Ganye', 'Gayuk', 'Gombi', 'Grie', 'Hong', 'Jada', 'Lamurde',
    'Madagali', 'Maiha', 'Mayo Belwa', 'Michika', 'Mubi North', 'Mubi South', 'Numan',
    'Shelleng', 'Song', 'Toungo', 'Yola North', 'Yola South',
  ],
  'Lagos': [
    'Agege', 'Ajeromi Ifelodun', 'Alimosho', 'Amuwo Odofin', 'Apapa',
    'Badagry', 'Epe', 'Eti Osa', 'Ibeju Lekki', 'Ifako Ijaiye', 'Ikeja', 'Ikorodu',
    'Kosofe', 'Lagos Island', 'Lagos Mainland', 'Mushin', 'Ojo', 'Oshodi Isolo',
    'Somolu', 'Surulere',
  ],
  'FCT': ['Abaji', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali', 'Municipal Area Council'],
  'Oyo': ['Ibadan North', 'Ibadan North-East', 'Ibadan North-West', 'Ibadan South-East', 'Ibadan South-West', 'Ibarapa Central', 'Ibarapa East', 'Ibarapa North', 'Ido', 'Irepo', 'Iseyin', 'Itesiwaju', 'Iwajowa', 'Kajola', 'Lagelu', 'Ogbomosho North', 'Ogbomosho South', 'Ogo Oluwa', 'Olorunsogo', 'Oluyole', 'Ona Ara', 'Orelope', 'Ori Ire', 'Oyo', 'Oyo East', 'Saki East', 'Saki West', 'Surulere'],
  'Ogun': ['Abeokuta North', 'Abeokuta South', 'Ado Odo Ota', 'Ewekoro', 'Ifo', 'Ijebu East', 'Ijebu North', 'Ijebu North East', 'Ijebu Ode', 'Ikenne', 'Imeko Afon', 'Ipokia', 'Obafemi Owode', 'Odeda', 'Odogbolu', 'Ogun Waterside', 'Remo North', 'Shagamu'],
  'Rivers': ['Abua Odual', 'Ahoada East', 'Ahoada West', 'Akuku Toru', 'Andoni', 'Asari Toru', 'Bonny', 'Degema', 'Eleme', 'Emohua', 'Etche', 'Gokana', 'Ikwerre', 'Khana', 'Obio Akpor', 'Ogba Egbema Ndoni', 'Ogu Bolo', 'Okrika', 'Omuma', 'Opobo Nkoro', 'Oyigbo', 'Port Harcourt', 'Tai'],
};

const Companies = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [openNewCompanyModal, setOpenNewCompanyModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [availableLGAs, setAvailableLGAs] = useState<string[]>([]);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Final Brief Modal state
  const [finalBriefModalOpen, setFinalBriefModalOpen] = useState(false);
  const [selectedCompanyForBrief, setSelectedCompanyForBrief] = useState<{ companyId: number; companyName: string } | null>(null);

  const router = useRouter();

  const [formData, setFormData] = useState({
    companyId: '',
    companyName: '',
    natureOfBusiness: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    companyCity: '',
    LGA: '',
    state: '',
    TIN: '',
    onStockExchange: '',
    dateListedOnSE: '',
    dateOfIncorporation: '',
    status: 'active',
  });

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_APP_URL}/companies`);
        setCompanies(response.data);
        setFilteredCompanies(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load companies data.');
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = companies.filter(
      (company) => 
        company.companyName.toLowerCase().includes(query) ||
        company.companyId.toLowerCase().includes(query)
    );
    setFilteredCompanies(filtered);
    setPage(0);
  };

  const handleView = (company: Company) => {
    setSelectedCompany(company);
    setOpenViewModal(true);
  };

  const handleEdit = (company: Company) => {
    setSelectedCompany(company);
    setFormData({
      companyId: company.companyId || '',
      companyName: company.companyName || '',
      natureOfBusiness: company.natureOfBusiness || '',
      companyEmail: company.companyEmail || '',
      companyPhone: company.companyPhone || '',
      companyAddress: company.companyAddress || '',
      companyCity: company.companyCity || '',
      LGA: company.LGA || '',
      state: company.state || '',
      TIN: company.TIN || '',
      onStockExchange: company.onStockExchange || '',
      dateListedOnSE: company.dateListedOnSE || '',
      dateOfIncorporation: company.dateOfIncorporation || '',
      status: company.status || 'active',
    });
    setAvailableLGAs(lgaData[company.state] || []);
    setOpenEditModal(true);
  };

  const handleOpenFinalBriefModal = (company: Company) => {
    setSelectedCompanyForBrief({
      companyId: Number(company.companyId),
      companyName: company.companyName,
    });
    setFinalBriefModalOpen(true);
  };

  const handleCloseFinalBriefModal = () => {
    setFinalBriefModalOpen(false);
    setSelectedCompanyForBrief(null);
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | { name?: string; value: unknown }>
  ) => {
    const { name, value } = e.target as HTMLInputElement;
    
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'state') {
      setAvailableLGAs(lgaData[value] || []);
      setFormData((prev) => ({ ...prev, LGA: '' }));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent, isEdit = false) => {
    e.preventDefault();
    setFormSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Generate companyId if not provided (for new companies)
      const submitData = { ...formData };
      if (!isEdit && !submitData.companyId) {
        submitData.companyId = `CMP-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      }

      if (isEdit && selectedCompany) {
        await axios.put(`${process.env.NEXT_PUBLIC_APP_URL}/companies/${selectedCompany.id}`, submitData);
        setSuccess('Company updated successfully!');
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_APP_URL}/companies`, submitData);
        setSuccess('Company created successfully!');
      }

      setOpenNewCompanyModal(false);
      setOpenEditModal(false);
      
      // Refresh the list
      const response = await axios.get(`${process.env.NEXT_PUBLIC_APP_URL}/companies`);
      setCompanies(response.data);
      setFilteredCompanies(response.data);
      
      // Reset form
      resetForm();
      
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save company.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      companyId: '',
      companyName: '',
      natureOfBusiness: '',
      companyEmail: '',
      companyPhone: '',
      companyAddress: '',
      companyCity: '',
      LGA: '',
      state: '',
      TIN: '',
      onStockExchange: '',
      dateListedOnSE: '',
      dateOfIncorporation: '',
      status: 'active',
    });
    setAvailableLGAs([]);
  };

  const displayedCompanies = filteredCompanies.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Companies</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => {
            resetForm();
            setOpenNewCompanyModal(true);
          }}
        >
          New Company
        </Button>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}
      {success && (
        <Typography color="success" sx={{ mb: 2 }}>
          {success}
        </Typography>
      )}

      <TextField
        placeholder="Search by name or ID"
        value={searchQuery}
        onChange={handleSearch}
        variant="outlined"
        fullWidth
        sx={{ mb: 2 }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Company ID</TableCell>
              <TableCell>Company Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : displayedCompanies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography color="text.secondary">No companies found.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              displayedCompanies.map((company) => (
                <TableRow key={company.id || company.companyId}>
                  <TableCell>{company.companyId}</TableCell>
                  <TableCell>{company.companyName}</TableCell>
                  <TableCell>{company.companyEmail}</TableCell>
                  <TableCell>{company.companyPhone}</TableCell>
                  <TableCell>
                    <Chip
                      label={company.status}
                      color={company.status === 'active' ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleView(company)} color="primary" title="View Company">
                      <Visibility />
                    </IconButton>
                    <IconButton onClick={() => handleEdit(company)} color="secondary" title="Edit Company">
                      <Edit />
                    </IconButton>
                    <IconButton 
                      onClick={() => handleOpenFinalBriefModal(company)} 
                      color="primary" 
                      title="Add Final Brief"
                    >
                      <Description />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredCompanies.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* New Company Modal */}
      <Modal open={openNewCompanyModal} onClose={() => setOpenNewCompanyModal(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h5" gutterBottom>
            Create New Company
          </Typography>
          <form onSubmit={(e) => handleFormSubmit(e, false)}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Company Name"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Nature of Business"
                  name="natureOfBusiness"
                  value={formData.natureOfBusiness}
                  onChange={handleFormChange}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Email"
                  name="companyEmail"
                  type="email"
                  value={formData.companyEmail}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Phone"
                  name="companyPhone"
                  value={formData.companyPhone}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Address"
                  name="companyAddress"
                  value={formData.companyAddress}
                  onChange={handleFormChange}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="City"
                  name="companyCity"
                  value={formData.companyCity}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>State</InputLabel>
                  <Select
                    name="state"
                    value={formData.state}
                    onChange={handleFormChange}
                    label="State"
                  >
                    <MenuItem value="">Select State</MenuItem>
                    {nigerianStates.map((state) => (
                      <MenuItem key={state} value={state}>{state}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>LGA</InputLabel>
                  <Select
                    name="LGA"
                    value={formData.LGA}
                    onChange={handleFormChange}
                    label="LGA"
                    disabled={!formData.state}
                  >
                    <MenuItem value="">Select LGA</MenuItem>
                    {availableLGAs.map((lga) => (
                      <MenuItem key={lga} value={lga}>{lga}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="TIN"
                  name="TIN"
                  value={formData.TIN}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>On Stock Exchange</InputLabel>
                  <Select
                    name="onStockExchange"
                    value={formData.onStockExchange}
                    onChange={handleFormChange}
                    label="On Stock Exchange"
                  >
                    <MenuItem value="">Select Option</MenuItem>
                    <MenuItem value="Yes">Yes</MenuItem>
                    <MenuItem value="No">No</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date Listed on SE"
                  name="dateListedOnSE"
                  type="date"
                  value={formData.dateListedOnSE}
                  onChange={handleFormChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date of Incorporation"
                  name="dateOfIncorporation"
                  type="date"
                  value={formData.dateOfIncorporation}
                  onChange={handleFormChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    label="Status"
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="suspended">Suspended</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
              <Button
                onClick={() => setOpenNewCompanyModal(false)}
                disabled={formSubmitting}
                type="button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={formSubmitting}
                startIcon={formSubmitting ? <CircularProgress size={20} /> : null}
              >
                {formSubmitting ? 'Creating...' : 'Create Company'}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      {/* Edit Company Modal */}
      <Modal open={openEditModal} onClose={() => setOpenEditModal(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h5" gutterBottom>
            Edit Company
          </Typography>
          <form onSubmit={(e) => handleFormSubmit(e, true)}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Company Name"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Nature of Business"
                  name="natureOfBusiness"
                  value={formData.natureOfBusiness}
                  onChange={handleFormChange}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Email"
                  name="companyEmail"
                  type="email"
                  value={formData.companyEmail}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Phone"
                  name="companyPhone"
                  value={formData.companyPhone}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Address"
                  name="companyAddress"
                  value={formData.companyAddress}
                  onChange={handleFormChange}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="City"
                  name="companyCity"
                  value={formData.companyCity}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>State</InputLabel>
                  <Select
                    name="state"
                    value={formData.state}
                    onChange={handleFormChange}
                    label="State"
                  >
                    <MenuItem value="">Select State</MenuItem>
                    {nigerianStates.map((state) => (
                      <MenuItem key={state} value={state}>{state}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>LGA</InputLabel>
                  <Select
                    name="LGA"
                    value={formData.LGA}
                    onChange={handleFormChange}
                    label="LGA"
                    disabled={!formData.state}
                  >
                    <MenuItem value="">Select LGA</MenuItem>
                    {availableLGAs.map((lga) => (
                      <MenuItem key={lga} value={lga}>{lga}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="TIN"
                  name="TIN"
                  value={formData.TIN}
                  onChange={handleFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>On Stock Exchange</InputLabel>
                  <Select
                    name="onStockExchange"
                    value={formData.onStockExchange}
                    onChange={handleFormChange}
                    label="On Stock Exchange"
                  >
                    <MenuItem value="">Select Option</MenuItem>
                    <MenuItem value="Yes">Yes</MenuItem>
                    <MenuItem value="No">No</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date Listed on SE"
                  name="dateListedOnSE"
                  type="date"
                  value={formData.dateListedOnSE}
                  onChange={handleFormChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date of Incorporation"
                  name="dateOfIncorporation"
                  type="date"
                  value={formData.dateOfIncorporation}
                  onChange={handleFormChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    label="Status"
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="suspended">Suspended</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
              <Button
                onClick={() => setOpenEditModal(false)}
                disabled={formSubmitting}
                type="button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={formSubmitting}
                startIcon={formSubmitting ? <CircularProgress size={20} /> : null}
              >
                {formSubmitting ? 'Updating...' : 'Update Company'}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      {/* View Company Modal */}
      <Modal open={openViewModal} onClose={() => setOpenViewModal(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h5" gutterBottom>
            Company Details
          </Typography>
          {selectedCompany && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">Company ID</Typography>
                <Typography variant="body1">{selectedCompany.companyId}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                <Chip
                  label={selectedCompany.status}
                  color={selectedCompany.status === 'active' ? 'success' : 'default'}
                  size="small"
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="textSecondary">Company Name</Typography>
                <Typography variant="body1">{selectedCompany.companyName}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="textSecondary">Nature of Business</Typography>
                <Typography variant="body1">{selectedCompany.natureOfBusiness || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">Email</Typography>
                <Typography variant="body1">{selectedCompany.companyEmail}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">Phone</Typography>
                <Typography variant="body1">{selectedCompany.companyPhone}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="textSecondary">Address</Typography>
                <Typography variant="body1">{selectedCompany.companyAddress}</Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="subtitle2" color="textSecondary">City</Typography>
                <Typography variant="body1">{selectedCompany.companyCity}</Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="subtitle2" color="textSecondary">LGA</Typography>
                <Typography variant="body1">{selectedCompany.LGA}</Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="subtitle2" color="textSecondary">State</Typography>
                <Typography variant="body1">{selectedCompany.state}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">TIN</Typography>
                <Typography variant="body1">{selectedCompany.TIN || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">On Stock Exchange</Typography>
                <Typography variant="body1">{selectedCompany.onStockExchange || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">Date Listed on SE</Typography>
                <Typography variant="body1">{formatDate(selectedCompany.dateListedOnSE)}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">Date of Incorporation</Typography>
                <Typography variant="body1">{formatDate(selectedCompany.dateOfIncorporation)}</Typography>
              </Grid>
              {selectedCompany.createdAt && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="textSecondary">Created At</Typography>
                  <Typography variant="body1">{new Date(selectedCompany.createdAt).toLocaleString()}</Typography>
                </Grid>
              )}
            </Grid>
          )}
          <Box sx={{ mt: 3, textAlign: 'right' }}>
            <Button
              onClick={() => setOpenViewModal(false)}
              variant="contained"
              color="primary"
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Final Briefs Modal */}
      <FinalBriefsModal
        open={finalBriefModalOpen}
        company={selectedCompanyForBrief}
        onClose={handleCloseFinalBriefModal}
        initialMode="create"
      />
    </>
  );
};

export default Companies;