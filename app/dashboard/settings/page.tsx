'use client';

import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase-auth-context';
import withAuth from '@/lib/with-auth';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { userUtils } from '@/lib/firebase-utils';
import toast from 'react-hot-toast';

function SettingsPageInner() {
  const { user, userProfile } = useAuth();
  const [displayName, setDisplayName] = useState(userProfile?.displayName || user?.displayName || '');
  const [phoneNumber, setPhoneNumber] = useState(userProfile?.phoneNumber || '');
  const [address, setAddress] = useState({
    street: userProfile?.address?.street || '',
    city: userProfile?.address?.city || '',
    state: userProfile?.address?.state || '',
    zipCode: userProfile?.address?.zipCode || '',
    country: userProfile?.address?.country || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(userProfile?.displayName || user?.displayName || '');
    setPhoneNumber(userProfile?.phoneNumber || '');
    setAddress({
      street: userProfile?.address?.street || '',
      city: userProfile?.address?.city || '',
      state: userProfile?.address?.state || '',
      zipCode: userProfile?.address?.zipCode || '',
      country: userProfile?.address?.country || '',
    });
  }, [userProfile, user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await userUtils.updateUserProfile(user.uid, {
        displayName,
        phoneNumber,
        address,
        updatedAt: new Date().toISOString(),
      } as any);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600">Manage your profile details</p>
        </motion.div>

        <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-6 border border-white/20 shadow-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
            <input className="w-full border rounded-lg px-3 py-2" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input className="w-full border rounded-lg px-3 py-2" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
              <input className="w-full border rounded-lg px-3 py-2" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input className="w-full border rounded-lg px-3 py-2" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input className="w-full border rounded-lg px-3 py-2" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Zip</label>
              <input className="w-full border rounded-lg px-3 py-2" value={address.zipCode} onChange={(e) => setAddress({ ...address, zipCode: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input className="w-full border rounded-lg px-3 py-2" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
            </div>
          </div>
          <div className="pt-2">
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-gray-600">Loading...</div>}>
      <SettingsPageInner />
    </Suspense>
  );
}

export default withAuth(SettingsPage as any, false);


