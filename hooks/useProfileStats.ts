import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export interface ProfileStats {
  totalConnections: number;
  totalChats: number;
  profileViews: number;
  pitchMaterialsCount: number;
  fundingRequestsCount: number;
  notificationsCount: number;
  unreadNotificationsCount: number;
}

export function useProfileStats() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ProfileStats>({
    totalConnections: 0,
    totalChats: 0,
    profileViews: 0,
    pitchMaterialsCount: 0,
    fundingRequestsCount: 0,
    notificationsCount: 0,
    unreadNotificationsCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Count conversation members (connections via chats)
      const connectionsResult = await supabase
        .from('conversation_members')
        .select('conversation_id', { count: 'exact', head: true })
        .eq('profile_id', user.id);

      // Count total conversations (chats)
      const chatsResult = await supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('profile_id', user.id);

      // Count profile views (with error handling if table doesn't exist)
      let profileViewsCount = 0;
      try {
        const viewsResult = await supabase
          .from('profile_views')
          .select('id', { count: 'exact', head: true })
          .eq('viewed_profile_id', user.id);
        profileViewsCount = viewsResult.count || 0;
      } catch (viewsError) {
        console.log('Profile views table not available, defaulting to 0');
      }

      // Fetch remaining stats in parallel
      const [
        pitchesResult,
        fundingResult,
        notificationsResult,
      ] = await Promise.all([
        // Count pitch materials
        supabase
          .from('pitch_materials')
          .select('id', { count: 'exact', head: true })
          .eq('owner_profile_id', user.id),

        // Count funding requests
        supabase
          .from('funding_requests')
          .select('id', { count: 'exact', head: true })
          .eq('founder_id', user.id),

        // Count notifications
        supabase
          .from('notifications')
          .select('id, read', { count: 'exact' })
          .eq('profile_id', user.id),
      ]);

      const totalConnections = connectionsResult.count || 0;
      
      // Count unique conversations (chats)
      const conversations = chatsResult.data || [];
      const uniqueConversations = new Set(conversations.map((c: any) => c.conversation_id));
      const totalChats = uniqueConversations.size;
      
      const profileViews = profileViewsCount;
      const pitchMaterialsCount = pitchesResult.count || 0;
      const fundingRequestsCount = fundingResult.count || 0;
      
      const notifications = notificationsResult.data || [];
      const notificationsCount = notifications.length;
      const unreadNotificationsCount = notifications.filter((n: any) => !n.read).length;

      setStats({
        totalConnections,
        totalChats,
        profileViews,
        pitchMaterialsCount,
        fundingRequestsCount,
        notificationsCount,
        unreadNotificationsCount,
      });
    } catch (err: any) {
      console.error('Error fetching profile stats:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refresh: fetchStats,
  };
}
