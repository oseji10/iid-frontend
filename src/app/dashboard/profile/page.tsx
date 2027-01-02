'use client';

// React Imports
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

// MUI Imports
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

// Axios Import
import axios from 'axios';
import Cookies from 'js-cookie';

import SignatureUpload from '../../components/SignatureUpload';
import api from '../../utils/api';

const emptyDetails = { firstName: '', lastName: '', email: '', phoneNumber: '' };
const emptyPasswords = { currentPassword: '', newPassword: '', newPasswordConfirmation: '' };

type Details = typeof emptyDetails;
type Passwords = typeof emptyPasswords;
type Notice = { severity: 'success' | 'error'; text: string } | null;

// Accepts { user: {...} }, { data: {...} } or the user itself, in camelCase or snake_case
const toDetails = (body: any): Details => {
  const user = body?.user ?? body?.data ?? body ?? {};
  const [first = '', ...rest] = String(user.name ?? '').trim().split(/\s+/);

  return {
    firstName: user.firstName ?? user.first_name ?? user.firstname ?? first,
    lastName: user.lastName ?? user.last_name ?? user.lastname ?? rest.join(' '),
    email: user.email ?? '',
    phoneNumber: user.phoneNumber ?? user.phone_number ?? user.phone ?? '',
  };
};

const fromCookies = (): Details => ({
  firstName: Cookies.get('firstName') || '',
  lastName: Cookies.get('lastName') || '',
  email: Cookies.get('email') || '',
  phoneNumber: Cookies.get('phoneNumber') || '',
});

const errorText = (err: unknown) =>
  (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'An error occurred. Please try again.';

const authHeaders = () => ({ headers: { Authorization: `Bearer ${Cookies.get('authToken')}` } });

const ProfilePage = () => {
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [passwords, setPasswords] = useState<Passwords>(emptyPasswords);
  const [shown, setShown] = useState<Partial<Record<keyof Passwords, boolean>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [detailsNotice, setDetailsNotice] = useState<Notice>(null);
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);

  useEffect(() => {
    api
      .get('/me')
      .then(({ data }) => setDetails(toDetails(data)))
      .catch(() => {
        setDetails(fromCookies());
        setDetailsNotice({ severity: 'error', text: 'Your details could not be loaded from the server.' });
      })
      .finally(() => setLoading(false));
  }, []);

  const saveDetails = async (e: FormEvent) => {
    e.preventDefault();
    setDetailsNotice(null);
    setSaving(true);

    try {
      await axios.put(`${process.env.NEXT_PUBLIC_APP_URL}/update-profile`, details, authHeaders());
      setDetailsNotice({ severity: 'success', text: 'Profile updated.' });
    } catch (err) {
      setDetailsNotice({ severity: 'error', text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (passwords.newPassword !== passwords.newPasswordConfirmation) {
      setPasswordNotice({ severity: 'error', text: 'New password and confirm password do not match.' });
      return;
    }

    setChanging(true);

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_APP_URL}/change-password`, passwords, authHeaders());
      setPasswords(emptyPasswords);
      setPasswordNotice({ severity: 'success', text: 'Password updated.' });
    } catch (err) {
      setPasswordNotice({ severity: 'error', text: errorText(err) });
    } finally {
      setChanging(false);
    }
  };

  const detailField = (name: keyof Details, label: string, type = 'text') => (
    <TextField
      fullWidth
      required
      type={type}
      label={label}
      value={details[name]}
      disabled={loading}
      onChange={(e: ChangeEvent<HTMLInputElement>) => setDetails((prev) => ({ ...prev, [name]: e.target.value }))}
    />
  );

  const passwordField = (name: keyof Passwords, label: string, className = '') => (
    <TextField
      fullWidth
      required
      className={className}
      type={shown[name] ? 'text' : 'password'}
      label={label}
      value={passwords[name]}
      onChange={(e: ChangeEvent<HTMLInputElement>) => setPasswords((prev) => ({ ...prev, [name]: e.target.value }))}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={`${shown[name] ? 'Hide' : 'Show'} ${label}`}
              onClick={() => setShown((prev) => ({ ...prev, [name]: !prev[name] }))}
            >
              {shown[name] ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );

  const fullName = `${details.firstName} ${details.lastName}`.trim();
  const initials = `${details.firstName.charAt(0)}${details.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <Typography variant="h4" className="mbe-1">
        My profile
      </Typography>
      <Typography color="text.secondary" className="mbe-6">
        Manage your details, signature and password.
      </Typography>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col items-center gap-3 text-center">
              <Avatar sx={{ width: 88, height: 88, fontSize: 32, bgcolor: 'primary.main' }}>{initials || '?'}</Avatar>
              <div>
                <Typography variant="h6">{fullName || (loading ? 'Loading...' : 'Your name')}</Typography>
                <Typography variant="body2" color="text.secondary" className="break-all">
                  {details.email}
                </Typography>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <SignatureUpload />
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 flex flex-col gap-6">
          <Card>
            {loading && <LinearProgress />}
            <CardContent>
              <Typography variant="h6" className="mbe-4">
                Personal details
              </Typography>
              {detailsNotice && (
                <Alert severity={detailsNotice.severity} className="mbe-4">
                  {detailsNotice.text}
                </Alert>
              )}
              <form onSubmit={saveDetails} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {detailField('firstName', 'First name')}
                {detailField('lastName', 'Last name')}
                {detailField('email', 'Email', 'email')}
                {detailField('phoneNumber', 'Phone number')}
                <div className="sm:col-span-2 flex justify-end">
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading || saving}
                    startIcon={saving && <CircularProgress size={18} />}
                  >
                    {saving ? 'Saving...' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" className="mbe-4">
                Change password
              </Typography>
              {passwordNotice && (
                <Alert severity={passwordNotice.severity} className="mbe-4">
                  {passwordNotice.text}
                </Alert>
              )}
              <form onSubmit={changePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {passwordField('currentPassword', 'Current password', 'sm:col-span-2')}
                {passwordField('newPassword', 'New password')}
                {passwordField('newPasswordConfirmation', 'Confirm new password')}
                <div className="sm:col-span-2 flex justify-end">
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={changing}
                    startIcon={changing && <CircularProgress size={18} />}
                  >
                    {changing ? 'Updating...' : 'Update password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;