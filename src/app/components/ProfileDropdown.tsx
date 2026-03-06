import { User, LogOut } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router'
import { useState, useEffect } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'
import { Button } from '@/app/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar'
import { projectId } from '/utils/supabase/info'
import { supabase } from '@/lib/supabase'

interface ProfileDropdownProps {
  avatarUrl: string | null
  penName: string | null
  onProfileUpdate?: () => void
}

export function ProfileDropdown({
  avatarUrl,
  penName,
}: ProfileDropdownProps) {
  const { signOut, session, user } = useAuth() // ✅ use session directly
  const navigate = useNavigate()
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    if (!session?.access_token) return
    loadProfile(session.access_token)
  }, [session])

  const loadProfile = async (token: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/server/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        console.error('Profile fetch failed:', response.status)
        return
      }

      const data = await response.json()
      setProfile(data)
    } catch (error) {
      console.error('Failed to load profile:', error)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const handleProfileClick = () => {
    navigate('/profile')
  }

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }

    if (penName) return penName.substring(0, 2).toUpperCase()
    if (user?.email) return user.email.substring(0, 2).toUpperCase()
    return 'U'
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage
              src={profile?.avatar_url || avatarUrl || undefined}
              alt={profile?.full_name || penName || 'User'}
            />
            <AvatarFallback>{getInitials()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleProfileClick}>
          <User className="w-4 h-4 mr-2" />
          Profile
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
