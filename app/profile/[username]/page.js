'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Edit,
  Save,
  X,
  Eye,
  Settings,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import ProfileViewMode from '@/components/profile/ProfileViewMode';
import ProfileEditMode from '@/components/profile/ProfileEditMode';
import ThemePicker from '@/components/profile/ThemePicker';

export default function ProfilePageWYSIWYG() {
  const params = useParams();
  const router = useRouter();
  const username = params.username || 'preview';
  
  const [isOwner, setIsOwner] = useState(true); // For demo, assume user is owner
  const [isEditMode, setIsEditMode] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Profile data state
  const [profileData, setProfileData] = useState(null);
  const [draftData, setDraftData] = useState(null);
  
  useEffect(() => {
    // Load profile data from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('profileSettings');
      if (saved) {
        const data = JSON.parse(saved);
        setProfileData(data);
        setDraftData(data);
      } else {
        // Initialize with default data (no theme picker needed)
        const defaultData = {
          accentColor: '#3b82f6',
          displayName: 'My Creator Name',
          tagline: 'Your tagline here',
          bio: '',
          bioMode: 'image',
          bioImage: null,
          bioVideo: null,
          mission: '',
          storySections: [],
          country: 'US',
          location: '',
          email: '',
          phone: '',
          website: '',
          socials: {
            twitter: '',
            instagram: '',
            youtube: '',
            tiktok: '',
            linkedin: ''
          },
          heroMedia: { type: 'image', url: '' },
          tipJar: {
            enabled: true,
            title: 'Support My Work',
            description: 'Buy me a coffee!'
          }
        };
        setProfileData(defaultData);
        setDraftData(defaultData);
        // Auto-enter edit mode for first-time users
        setIsEditMode(true);
      }
    }
  }, []);

  const handleEnterEditMode = () => {
    setIsEditMode(true);
    setDraftData({ ...profileData }); // Create draft copy
  };

  const handleSaveChanges = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('profileSettings', JSON.stringify(draftData));
      setProfileData(draftData);
      setIsEditMode(false);
      setHasUnsavedChanges(false);
      toast.success('Profile published successfully!');
    }
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      if (confirm('You have unsaved changes. Discard them?')) {
        setDraftData({ ...profileData });
        setIsEditMode(false);
        setHasUnsavedChanges(false);
      }
    } else {
      setIsEditMode(false);
    }
  };

  const handleThemeSelect = (themeId, color) => {
    const newData = {
      theme: themeId,
      accentColor: color,
      displayName: 'My Creator Name',
      tagline: 'Your tagline here',
      bio: '',
      country: 'US',
      location: '',
      email: '',
      phone: '',
      website: '',
      socials: {
        twitter: '',
        instagram: '',
        youtube: '',
        tiktok: '',
        facebook: '',
        linkedin: '',
      },
      heroMedia: {
        type: 'none',
        url: '',
        videoUrl: '',
      },
      gallery: [],
      milestones: [{ year: '', title: '', description: '' }],
      stats: [{ label: '', value: '' }],
      achievements: [''],
      profileAds: {
        enabled: false,
        headerAd: false,
        sidebarAd: false,
        inContentAd: false,
      },
      tipJar: {
        enabled: true,
        title: 'Support My Work',
        description: '',
        presets: [5, 10, 25, 50],
        wallet: '',
      },
    };
    setProfileData(newData);
    setDraftData(newData);
    setShowThemePicker(false);
    setIsEditMode(true); // Enter edit mode immediately
    toast.success('Theme selected! Start customizing your profile.');
  };

  const updateDraft = (updates) => {
    setDraftData({ ...draftData, ...updates });
    setHasUnsavedChanges(true);
  };

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-bold mb-2">Create Your Profile</h2>
          <p className="text-muted-foreground mb-4">Choose a theme to get started</p>
          <Button onClick={() => setShowThemePicker(true)}>Choose Theme</Button>
        </div>
        
        <ThemePicker
          open={showThemePicker}
          onClose={() => setShowThemePicker(false)}
          onSelect={handleThemeSelect}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Edit Header */}
      {isOwner && (
        <div className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between px-6 py-3">
            <div className="flex items-center gap-3">
              {isEditMode ? (
                <>
                  <Badge variant="secondary" className="gap-1">
                    <Edit className="w-3 h-3" />
                    Editing Mode
                  </Badge>
                  {hasUnsavedChanges && (
                    <span className="text-sm text-orange-500">• Unsaved changes</span>
                  )}
                </>
              ) : (
                <Badge variant="outline">Public View</Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isEditMode ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewMode(!previewMode)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {previewMode ? 'Exit Preview' : 'Preview as Visitor'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowThemePicker(true)}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Change Theme
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSaveChanges}>
                    <Save className="w-4 h-4 mr-2" />
                    Publish Changes
                  </Button>
                </>
              ) : (
                <Button size="sm" onClick={handleEnterEditMode}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Profile Content */}
      {isEditMode && !previewMode ? (
        <ProfileEditMode 
          data={draftData} 
          onUpdate={updateDraft}
        />
      ) : (
        <ProfileViewMode data={profileData} />
      )}

      {/* Theme Picker Dialog */}
      <ThemePicker
        open={showThemePicker}
        onClose={() => setShowThemePicker(false)}
        onSelect={(themeId, color) => {
          updateDraft({ theme: themeId, accentColor: color });
          setShowThemePicker(false);
          toast.success('Theme changed!');
        }}
      />
    </div>
  );
}
