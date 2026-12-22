'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { PARTNER_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input, Select } from '@/components/ui';

export default function AffiliateProfilePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['affiliate', 'profile'],
    queryFn: () => apiRequest('/api/affiliates/profile'), });

  const [profileForm, setProfileForm] = useState(null);
  const [payoutForm, setPayoutForm] = useState({
    method: 'india', bankCountry: '', bankName: '', swiftCode: '', currency: '',
    accountHolderName: '',
    bankAccountNumber: '',
    ifsc: '',
    upiId: '',
    pan: '', });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPayout, setSavingPayout] = useState(false);

  useEffect(() => {
    if (data && !profileForm) {
      setProfileForm({
        name: data.user?.name || '',
        mobile: data.user?.mobile || '',
        affiliateType: data.profile?.affiliateType || 'affiliate',
        category: data.profile?.category || 'General',
        website: data.profile?.website || '',
        bio: data.profile?.bio || '',
        youtube: data.profile?.socialLinks?.youtube || '',
        twitter: data.profile?.socialLinks?.twitter || '',
        instagram: data.profile?.socialLinks?.instagram || '',
        linkedin: data.profile?.socialLinks?.linkedin || '', }); } }, [data, profileForm]);

  async function saveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiRequest('/api/affiliates/profile', {
        method: 'PATCH',
        body: {
          name: profileForm.name,
          mobile: profileForm.mobile,
          affiliateType: profileForm.affiliateType,
          category: profileForm.category,
          website: profileForm.website,
          bio: profileForm.bio,
          socialLinks: {
            youtube: profileForm.youtube,
            twitter: profileForm.twitter,
            instagram: profileForm.instagram,
            linkedin: profileForm.linkedin, }, }, });
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'profile'] });
      toast('Profile updated'); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSavingProfile(false); } }

  async function savePayoutDetails(e) {
    e.preventDefault();
    setSavingPayout(true);
    try {
      await apiRequest('/api/affiliates/payout-details', {
        method: 'PUT',
        body: payoutForm, });
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'profile'] });
      setPayoutForm({
        method: payoutForm.method, bankCountry: '', bankName: '', swiftCode: '', currency: '',
        accountHolderName: '',
        bankAccountNumber: '',
        ifsc: '',
        upiId: '',
        pan: '', });
      toast('Payout bank details encrypted and saved'); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSavingPayout(false); } }

  if (!profileForm) return <div className="text-xs text-slate-500">Loading profile...</div>;

  const masked = data?.profile?.payoutDetailsMasked;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Profile & Payout Settings</h1>
        <p className="text-xs text-slate-500">
          Update your creator bio, social channels, and AES-256 encrypted payout details.
        </p>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold">Partner Profile</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={profileForm.name}
              onChange={(e) => setProfileForm((s) => ({ ...s, name: e.target.value }))}
            />
            <Input
              label="Mobile Number"
              value={profileForm.mobile}
              onChange={(e) => setProfileForm((s) => ({ ...s, mobile: e.target.value }))}
            />
            <Select
              label="Affiliate Type"
              value={profileForm.affiliateType}
              onChange={(e) => setProfileForm((s) => ({ ...s, affiliateType: e.target.value }))}
            >
              <option value="affiliate">Affiliate</option>
              <option value="influencer">Influencer</option>
              <option value="creator">Creator</option>
            </Select>
            <Select
              label="Primary Category"
              value={profileForm.category}
              onChange={(e) => setProfileForm((s) => ({ ...s, category: e.target.value }))}
            >
              {!PARTNER_CATEGORIES.includes(profileForm.category) && profileForm.category && (
                <option value={profileForm.category}>{profileForm.category}</option>
              )}
              {PARTNER_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
            <Input
              label="Website"
              value={profileForm.website}
              onChange={(e) => setProfileForm((s) => ({ ...s, website: e.target.value }))}
            />
            <Input
              label="YouTube URL"
              value={profileForm.youtube}
              onChange={(e) => setProfileForm((s) => ({ ...s, youtube: e.target.value }))}
            />
            <Input
              label="X / Twitter URL"
              value={profileForm.twitter}
              onChange={(e) => setProfileForm((s) => ({ ...s, twitter: e.target.value }))}
            />
            <Input
              label="Instagram URL"
              value={profileForm.instagram}
              onChange={(e) => setProfileForm((s) => ({ ...s, instagram: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 ">Bio</label>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm((s) => ({ ...s, bio: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-[#fdfdfd] px-3 py-2 text-sm "
            />
          </div>
          <Button type="submit" loading={savingProfile}>
            Save Profile
          </Button>
        </form>
      </Card>

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-semibold">Payout Details (Encrypted at Rest)</h2>
        </div>

        {masked?.hasPayoutDetails && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-1 ">
            <p><strong>Saved Account:</strong> {masked.accountHolderName} ({masked.bankAccountLast4})</p>
            {masked.method === 'international' ? <p><strong>International bank:</strong> {masked.bankCountry} · {masked.currency}</p> : <p><strong>IFSC:</strong> {masked.ifsc || '—'} · <strong>UPI:</strong> {masked.upiIdMasked || '—'} · <strong>PAN:</strong> {masked.panMasked || '—'}</p>}
          </div>
        )}

        <form onSubmit={savePayoutDetails} className="space-y-3">
          <Select label="Payout method" value={payoutForm.method} onChange={(e) => setPayoutForm((s) => ({ ...s, method: e.target.value }))}><option value="india">India · Bank / UPI</option><option value="international">International bank transfer</option></Select>
          {payoutForm.method === 'international' && <p className="text-xs leading-5 text-[#65766a]">You can save international bank details now. International payouts are not yet available.</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Account Holder Name"
              required
              value={payoutForm.accountHolderName}
              onChange={(e) => setPayoutForm((s) => ({ ...s, accountHolderName: e.target.value }))}
            />
            <Input
              label={payoutForm.method === 'international' ? 'Account Number / IBAN' : 'Bank Account Number'}
              required={payoutForm.method === 'international'}
              maxLength={34}
              value={payoutForm.bankAccountNumber}
              onChange={(e) => setPayoutForm((s) => ({ ...s, bankAccountNumber: e.target.value }))}
            />
            {payoutForm.method === 'international' ? <>
              <Input label="Bank country" required maxLength={80} value={payoutForm.bankCountry} onChange={(e) => setPayoutForm((s) => ({ ...s, bankCountry: e.target.value }))} placeholder="e.g. United Kingdom" />
              <Input label="Bank name" required maxLength={140} value={payoutForm.bankName} onChange={(e) => setPayoutForm((s) => ({ ...s, bankName: e.target.value }))} />
              <Input label="SWIFT / BIC" required maxLength={11} value={payoutForm.swiftCode} onChange={(e) => setPayoutForm((s) => ({ ...s, swiftCode: e.target.value.toUpperCase() }))} />
              <Input label="Account currency" required maxLength={3} value={payoutForm.currency} onChange={(e) => setPayoutForm((s) => ({ ...s, currency: e.target.value.toUpperCase() }))} placeholder="e.g. USD" />
            </> : <>
            <Input
              label="IFSC Code"
              value={payoutForm.ifsc}
              onChange={(e) => setPayoutForm((s) => ({ ...s, ifsc: e.target.value.toUpperCase() }))}
            />
            <Input
              label="UPI ID (optional)"
              value={payoutForm.upiId}
              onChange={(e) => setPayoutForm((s) => ({ ...s, upiId: e.target.value }))}
            />
            <Input
              label="PAN (optional)"
              value={payoutForm.pan}
              onChange={(e) => setPayoutForm((s) => ({ ...s, pan: e.target.value.toUpperCase() }))}
            />
            </>}
          </div>
          <Button type="submit" loading={savingPayout}>
            Update Encrypted Payout Details
          </Button>
        </form>
      </Card>
    </div>
  );
}
