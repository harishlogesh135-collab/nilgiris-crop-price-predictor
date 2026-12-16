import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Info,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  User,
} from 'lucide-react';
import type { UserProfile } from '../../types/auth';
import { updateUserName } from '../../services/authService';
import { validateUserName } from '../../utils/validation';

interface ProfileSectionProps {
  user: UserProfile;
  onUserUpdated: (updated: UserProfile) => void;
  onLogoutConfirmed: () => void;
}

type ProfilePanel = 'overview' | 'edit' | 'contact' | 'about';

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  user,
  onUserUpdated,
  onLogoutConfirmed,
}) => {
  const [activePanel, setActivePanel] = useState<ProfilePanel>('overview');

  // Edit Username state
  const [draftUserName, setDraftUserName] = useState(user.userName);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Contact Us state
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSendingContact, setIsSendingContact] = useState(false);

  // Logout confirmation modal state
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    setEditSuccess(null);

    const validationError = validateUserName(draftUserName);
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await updateUserName(user.id, draftUserName);
      onUserUpdated(updated);
      setEditSuccess('User Name updated successfully.');
      setActivePanel('overview');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to update User Name.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus(null);

    if (!contactMessage.trim()) {
      setContactStatus({ type: 'error', text: 'Please enter your message before sending.' });
      return;
    }

    setIsSendingContact(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user.userName,
          email: user.email,
          subject: contactSubject.trim() || 'Nilgiris Crop Price Predictor Inquiry',
          message: contactMessage.trim(),
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || 'Unable to send inquiry.');
      }

      setContactSubject('');
      setContactMessage('');
      setContactStatus({
        type: 'success',
        text: `Inquiry received (Reference: ${payload.referenceId ?? 'SUBMITTED'}). Thank you for reaching out.`,
      });
    } catch (err) {
      setContactStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit inquiry.',
      });
    } finally {
      setIsSendingContact(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* User Identity Card */}
      <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#ece9dd]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#123724] text-white flex items-center justify-center font-display text-xl font-bold shrink-0">
              {user.userName.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123724]">
                {user.userName}
              </h2>
              <p className="text-sm text-[#4a6154]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] text-[#991b1b] border border-[#fecaca] text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>

        {editSuccess && (
          <div
            role="status"
            className="mt-4 p-3 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-xs sm:text-sm flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16a34a]" aria-hidden="true" />
            <span>{editSuccess}</span>
          </div>
        )}

        {/* Profile Fields */}
        <dl className="divide-y divide-[#ece9dd] text-sm mt-2">
          <div className="py-3.5 flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-[#4a6154]">
              <User className="w-4 h-4 text-[#246642]" aria-hidden="true" />
              <span>User Name</span>
            </dt>
            <dd className="font-semibold text-[#13221a]">{user.userName}</dd>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-[#4a6154]">
              <Mail className="w-4 h-4 text-[#246642]" aria-hidden="true" />
              <span>Email Address</span>
            </dt>
            <dd className="font-medium text-[#13221a] truncate">{user.email}</dd>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-[#4a6154]">
              <MapPin className="w-4 h-4 text-[#246642]" aria-hidden="true" />
              <span>Region</span>
            </dt>
            <dd className="font-semibold text-[#14532d]">{user.region}</dd>
          </div>
        </dl>

        {/* Action Navigation Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-5 mt-3 border-t border-[#ece9dd]">
          <button
            type="button"
            onClick={() => {
              setDraftUserName(user.userName);
              setEditError(null);
              setActivePanel(activePanel === 'edit' ? 'overview' : 'edit');
            }}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activePanel === 'edit'
                ? 'bg-[#14532d] text-white border-[#14532d]'
                : 'bg-[#faf9f4] hover:bg-[#f3f1e8] text-[#123724] border-[#d6d2c2]'
            }`}
          >
            <Edit3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'contact' ? 'overview' : 'contact')}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activePanel === 'contact'
                ? 'bg-[#14532d] text-white border-[#14532d]'
                : 'bg-[#faf9f4] hover:bg-[#f3f1e8] text-[#123724] border-[#d6d2c2]'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Contact Us</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'about' ? 'overview' : 'about')}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activePanel === 'about'
                ? 'bg-[#14532d] text-white border-[#14532d]'
                : 'bg-[#faf9f4] hover:bg-[#f3f1e8] text-[#123724] border-[#d6d2c2]'
            }`}
          >
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>About Application</span>
          </button>
        </div>
      </div>

      {/* Option 1: Edit Profile (User Name Only) */}
      {activePanel === 'edit' && (
        <form
          onSubmit={handleSaveUsername}
          className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div>
            <h3 className="font-display text-lg font-bold text-[#123724]">
              Edit Profile
            </h3>
            <p className="text-xs text-[#4a6154] mt-0.5">
              You can update your display User Name. Email Address and Region (&ldquo;The Nilgiris&rdquo;) remain locked.
            </p>
          </div>

          <div>
            <label
              htmlFor="edit-username"
              className="block text-sm font-semibold text-[#13221a] mb-1.5"
            >
              User Name
            </label>
            <input
              id="edit-username"
              type="text"
              required
              value={draftUserName}
              onChange={(e) => {
                setDraftUserName(e.target.value);
                if (editError) setEditError(null);
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] text-sm text-[#13221a] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20"
            />
            {editError && (
              <p className="mt-1.5 text-xs font-medium text-[#b91c1c]">{editError}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#123724] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {isSavingProfile ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('overview')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#f3f1e8] text-[#123724] text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Option 2: Contact Us */}
      {activePanel === 'contact' && (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#123724]">
              Contact Us
            </h3>
            <p className="text-xs sm:text-sm text-[#4a6154] mt-1">
              Agricultural Support &amp; Market Data Desk · Udhagamandalam (Ooty), The Nilgiris, Tamil Nadu 643001 · Email: support@nilgiriscroppredictor.org
            </p>
          </div>

          {contactStatus && (
            <div
              role="status"
              className={`p-3.5 rounded-xl text-xs sm:text-sm border ${
                contactStatus.type === 'success'
                  ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#166534]'
                  : 'bg-[#fef2f2] border-[#fecaca] text-[#991b1b]'
              }`}
            >
              {contactStatus.text}
            </div>
          )}

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="contact-subject"
                className="block text-sm font-semibold text-[#13221a] mb-1.5"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                placeholder="e.g., Ooty mandi price query or crop advisory feedback"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] text-sm text-[#13221a] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-sm font-semibold text-[#13221a] mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Write your question or local market feedback..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f4] border border-[#c8d4cb] text-sm text-[#13221a] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSendingContact}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#123724] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSendingContact ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Option 3: About Application */}
      {activePanel === 'about' && (
        <div className="bg-white border border-[#e2dfd2] rounded-2xl p-5 sm:p-6 shadow-xs space-y-3 text-sm text-[#394f43]">
          <h3 className="font-display text-lg font-bold text-[#123724]">
            About Nilgiris Crop Price Predictor
          </h3>
          <p className="leading-relaxed">
            Nilgiris Crop Price Predictor is an agricultural decision-support platform created for farmers and vegetable traders across The Nilgiris district, Tamil Nadu.
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm list-disc pl-5">
            <li>
              <strong>Market Prices:</strong> AGMARKNET / data.gov.in wholesale mandi records and Kaggle Indian commodity datasets converted accurately from ₹/quintal to ₹/kg.
            </li>
            <li>
              <strong>Crop Suggestions:</strong> Grounded in Tamil Nadu Agricultural University (TNAU) High-Altitude Cropping Patterns, Lateritic Hill Soil classifications, and Nilgiris Horticulture Department elevation advisories.
            </li>
            <li>
              <strong>Price Prediction:</strong> Chronological time-series ML pipeline comparing Linear Regression, Random Forest, Gradient Boosted Trees, and Seasonal AR with real MAE, RMSE, and MAPE validation.
            </li>
            <li>
              <strong>Weather:</strong> Live weather and 7-day forecasts via Open-Meteo for The Nilgiris coordinates (11.4102° N, 76.6950° E).
            </li>
          </ul>
        </div>
      )}

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
          className="fixed inset-0 z-50 bg-[#0b2418]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#e2dfd2] rounded-2xl p-6 max-w-sm w-full shadow-lg space-y-4">
            <h3 id="logout-confirm-title" className="font-display text-xl font-bold text-[#123724]">
              Confirm Log Out
            </h3>
            <p className="text-sm text-[#4a6154]">
              Are you sure you want to log out of your Nilgiris Crop Price Predictor session?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#f3f1e8] hover:bg-[#e5e2d5] text-[#123724] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogoutConfirmed();
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-sm font-semibold cursor-pointer"
              >
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
