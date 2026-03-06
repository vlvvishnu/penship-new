import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Upload,
  Save,
  LogOut,
} from 'lucide-react';

interface ProfileData {
  full_name: string;
  bio?: string;
  avatar_url: string | null;
}

const API_BASE =
  'https://enwtupzpimqjlqmpoglf.supabase.co/functions/v1/server';

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileData>({
    full_name: '',
    bio: '',
    avatar_url: null,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // ✅ Always get fresh token
  const getAccessToken = async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  };

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  // ==============================
  // LOAD PROFILE
  // ==============================
  const loadProfile = async () => {
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('No session');

      const response = await fetch(`${API_BASE}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error();

      const data = await response.json();
      setProfile({
        full_name: data.full_name || '',
        bio: data.bio || '',
        avatar_url: data.avatar_url || null,
      });
    } catch {
      toast({
        title: 'Failed to load profile',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // SAVE PROFILE
  // ==============================
  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const token = await getAccessToken();
      if (!token) throw new Error();

      const response = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.full_name,
          bio: profile.bio,
        }),
      });

      if (!response.ok) throw new Error();

      toast({ title: 'Profile updated' });
    } catch {
      toast({
        title: 'Profile update failed',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // AVATAR UPLOAD
  // ==============================
  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const token = await getAccessToken();
      if (!token) throw new Error();

      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch(`${API_BASE}/profile/avatar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) throw new Error();

      const data = await response.json();

      setProfile((prev) => ({
        ...prev,
        avatar_url: data.avatar_url,
      }));

      toast({ title: 'Avatar updated' });
    } catch {
      toast({
        title: 'Avatar upload failed',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  // ==============================
  // CHANGE PASSWORD
  // ==============================
  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast({
        title: 'Passwords do not match',
        variant: 'destructive',
      });
      return;
    }

    try {
      setChangingPassword(true);
      const token = await getAccessToken();
      if (!token) throw new Error();

      const response = await fetch(`${API_BASE}/profile/password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (!response.ok) throw new Error();

      toast({ title: 'Password changed successfully' });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      toast({
        title: 'Password change failed',
        variant: 'destructive',
      });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="h-14 border-b flex items-center justify-between px-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <Button onClick={handleSaveProfile} disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save Changes
        </Button>
      </header>

      <div className="max-w-2xl mx-auto p-8 space-y-8">
        {/* AVATAR */}
        <div className="border rounded-lg p-6">
          <Avatar className="w-24 h-24 mb-4">
            <AvatarImage src={profile.avatar_url || undefined} />
            <AvatarFallback>
              {profile.full_name?.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            Upload Photo
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept="image/*"
            onChange={handleAvatarUpload}
          />
        </div>

        {/* PROFILE INFO */}
        <div className="border rounded-lg p-6 space-y-4">
          <Label>Email</Label>
          <Input value={user?.email || ''} disabled />

          <Label>Full Name</Label>
          <Input
            value={profile.full_name}
            onChange={(e) =>
              setProfile({
                ...profile,
                full_name: e.target.value,
              })
            }
          />
        </div>

        {/* PASSWORD */}
        <div className="border rounded-lg p-6 space-y-4">
          <Label>Current Password</Label>
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) =>
              setCurrentPassword(e.target.value)
            }
          />

          <Label>New Password</Label>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
          />

          <Label>Confirm Password</Label>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          <Button
            onClick={handleChangePassword}
            disabled={changingPassword}
          >
            {changingPassword && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            Change Password
          </Button>
        </div>

        <div className="border border-destructive rounded-lg p-6">
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
