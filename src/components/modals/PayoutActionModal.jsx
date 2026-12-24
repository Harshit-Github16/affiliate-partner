'use client';

import { useState } from 'react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCurrencyMinor } from '@/utils/format';
import { Button, Input, Modal, Select, StatusBadge } from '@/components/ui';

export default function PayoutActionModal({ payout, apiBasePath, onClose, onUpdated }) {
  const { toast } = useToast();
  const [action, setAction] = useState('approve');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!payout) return null;

  const availableActions = [];
  if (payout.status === 'pending') {
    availableActions.push({ value: 'approve', label: 'Approve Payout' });
    availableActions.push({ value: 'reject', label: 'Reject Payout' });
  }
  if (payout.status === 'approved') {
    availableActions.push({ value: 'mark_processing', label: 'Mark as Processing' });
    availableActions.push({ value: 'mark_paid', label: 'Record manual payment' });
    availableActions.push({ value: 'reject', label: 'Reject Payout' });
  }
  if (payout.status === 'processing') {
    availableActions.push({ value: 'mark_paid', label: 'Record manual payment' });
    availableActions.push({ value: 'mark_failed', label: 'Mark Payment Failed' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest(`${apiBasePath}/${payout._id}`, {
        method: 'PATCH',
        body: {
          action,
          ...(action === 'mark_paid' ? { paymentMethod, paymentReference } : {}),
          ...(action === 'reject' ? { rejectionReason: reason } : {}),
          ...(action === 'mark_failed' ? { failureReason: reason } : {}),
        },
      });
      toast('Payout updated successfully');
      onUpdated?.();
      onClose();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={Boolean(payout)} onClose={onClose} title="Manage Payout Request">
      <div className="space-y-4">
        <div className="space-y-1.5 rounded-xl border border-[#3a4241] bg-[#142423] p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-white/60">Affiliate</span>
            <span className="font-medium text-white">{payout.affiliateUserId?.name || 'Affiliate'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/60">Gross / TDS / Net Payable</span>
            <span className="font-semibold text-white">
              {formatCurrencyMinor(payout.requestedAmountMinor, payout.currency)} /{' '}
              {formatCurrencyMinor(payout.tdsMinor, payout.currency)} /{' '}
              {formatCurrencyMinor(payout.netPayableMinor, payout.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/60">Account</span>
            <span className="text-white/85">
              {payout.payoutDetailsMasked?.accountHolderName} ({payout.payoutDetailsMasked?.bankAccountLast4})
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/60">Current Status</span>
            {payout.status === 'paid' ? <span className="text-white/85">{payout.settlementEvidence === 'provider_confirmed' ? 'Provider confirmed' : payout.settlementEvidence === 'manual_recorded' ? 'Manually recorded' : 'Paid · evidence unverified'}</span> : <StatusBadge status={payout.status} />}
          </div>
        </div>

        {availableActions.length === 0 ? (
          <p className="text-xs text-white/55">No further transitions available for this payout.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Select
              label="Action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
            >
              {availableActions.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </Select>

            {action === 'mark_paid' && (
              <>
                <Select
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="bank_transfer">Bank Transfer (NEFT/IMPS/RTGS)</option>
                  <option value="upi">UPI</option>
                  <option value="manual">Manual Settlement</option>
                </Select>
                <Input
                  label="Payment Reference / UTR"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="UTR1234567890"
                />
              </>
            )}

            {(action === 'reject' || action === 'mark_failed') && (
              <Input
                label="Reason"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Provide reason for audit trail"
              />
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="contrast" loading={loading}>
                Confirm Action
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
