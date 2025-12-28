import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import {
  BORDER_RADIUS,
  COLORS,
  FONT_FAMILY,
  FONT_SIZES,
  GRADIENTS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '@/constants/theme';
import {
  BarChart3,
  Search,
  Filter,
  Grid3x3,
  List,
  Plus,
} from 'lucide-react-native';
import { useFundingOpportunities } from '@/hooks/useFunding';
import { OpportunityCard } from '@/components/funding/OpportunityCard';
import { OpportunityDetailsModal } from '@/components/funding/OpportunityDetailsModal';
import { CreateFundingRequestModal } from '@/components/funding/CreateFundingRequestModal';
import { useAuth } from '@/contexts/AuthContext';
import { useResponsive } from '@/hooks/useResponsive';
import { FundingOpportunity } from '@/types/funding';

type ViewMode = 'grid' | 'table';

export default function FundingScreen() {
  const { profile, user } = useAuth();
  const { isMobile } = useResponsive();
  const {
    opportunities,
    allOpportunities,
    loading,
    filters,
    updateFilters,
    resetFilters,
    refresh,
  } = useFundingOpportunities();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [createRequestModalVisible, setCreateRequestModalVisible] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<FundingOpportunity | null>(null);
  const [expressInterestOpportunity, setExpressInterestOpportunity] = useState<FundingOpportunity | null>(null);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const params = useLocalSearchParams();

  const isInvestor = profile?.role === 'investor';
  const isFounder = profile?.role === 'founder' || profile?.role === 'cofounder';

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    updateFilters({ search: text });
  };

  const activeFilterCount = 
    (filters.industries?.length || 0) +
    (filters.stages?.length || 0) +
    (filters.statuses?.length || 0) +
    (filters.minAmount > 0 ? 1 : 0) +
    (filters.maxAmount < 20000000 ? 1 : 0) +
    (filters.minValuation > 0 ? 1 : 0) +
    (filters.maxValuation < 100000000 ? 1 : 0);

  const handleOpportunityPress = (opportunity: FundingOpportunity) => {
    setSelectedOpportunity(opportunity);
  };

  const handleExpressInterest = (opportunity: FundingOpportunity) => {
    setExpressInterestOpportunity(opportunity);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />
        }>
        <LinearGradient colors={GRADIENTS.primary} style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.heroIcon}>
              <BarChart3 size={28} color={COLORS.background} strokeWidth={2} />
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>Funding Portal</Text>
              <Text style={styles.heroSubtitle}>
                {isInvestor 
                  ? 'Discover investment opportunities' 
                  : 'Manage your funding requests'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={20} color={COLORS.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search opportunities..."
              placeholderTextColor={COLORS.textSecondary}
              value={searchQuery}
              onChangeText={handleSearch}
            />
          </View>
          <TouchableOpacity
            style={[styles.filterButton, activeFilterCount > 0 && styles.filterButtonActive]}
            onPress={() => setFilterModalVisible(true)}
            activeOpacity={0.7}>
            <Filter size={20} color={activeFilterCount > 0 ? COLORS.background : COLORS.textSecondary} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.actionsBar}>
          <View style={styles.viewModeToggle}>
            <TouchableOpacity
              style={[styles.viewModeButton, viewMode === 'grid' && styles.viewModeButtonActive]}
              onPress={() => setViewMode('grid')}
              activeOpacity={0.7}>
              <Grid3x3 size={18} color={viewMode === 'grid' ? COLORS.primary : COLORS.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewModeButton, viewMode === 'table' && styles.viewModeButtonActive]}
              onPress={() => setViewMode('table')}
              activeOpacity={0.7}>
              <List size={18} color={viewMode === 'table' ? COLORS.primary : COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          {isFounder && (
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => setCreateRequestModalVisible(true)}
              activeOpacity={0.7}>
              <Plus size={18} color={COLORS.background} />
              <Text style={styles.createButtonText}>Create Request</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading opportunities...</Text>
          </View>
        ) : opportunities.length === 0 ? (
          <View style={styles.emptyState}>
            <BarChart3 size={48} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>
              {searchQuery || activeFilterCount > 0 
                ? 'No opportunities found' 
                : 'No funding opportunities yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery || activeFilterCount > 0
                ? 'Try adjusting your search or filters'
                : isFounder
                ? 'Create a funding request to get started'
                : 'Check back later for new opportunities'}
            </Text>
            {(searchQuery || activeFilterCount > 0) && (
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setSearchQuery('');
                  resetFilters();
                }}
                activeOpacity={0.7}>
                <Text style={styles.resetButtonText}>Reset Filters</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={viewMode === 'grid' ? styles.gridView : styles.tableView}>
            {opportunities.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                onPress={() => handleOpportunityPress(opportunity)}
              />
            ))}
          </View>
        )}

        {!loading && opportunities.length > 0 && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsText}>
              Showing {opportunities.length} of {allOpportunities.length} opportunities
            </Text>
          </View>
        )}
      </ScrollView>

      {selectedOpportunity && (
        <OpportunityDetailsModal
          visible={!!selectedOpportunity}
          opportunity={selectedOpportunity}
          onClose={() => setSelectedOpportunity(null)}
          onExpressInterest={handleExpressInterest}
        />
      )}

      {isFounder && (
        <CreateFundingRequestModal
          visible={createRequestModalVisible}
          onClose={() => {
            setCreateRequestModalVisible(false);
            setEditingRequestId(null);
          }}
          editingRequestId={editingRequestId}
          onSuccess={() => {
            refresh();
            setCreateRequestModalVisible(false);
            setEditingRequestId(null);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    gap: SPACING.lg,
  },
  heroCard: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    ...SHADOWS.md,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroText: {
    flex: 1,
  },
  heroTitle: {
    fontFamily: FONT_FAMILY.displayBold,
    fontSize: FONT_SIZES.xxl,
    color: COLORS.background,
    marginBottom: SPACING.xs / 2,
  },
  heroSubtitle: {
    ...TYPOGRAPHY.body,
    color: 'rgba(255,255,255,0.85)',
  },
  searchSection: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    position: 'relative',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.error,
    borderRadius: BORDER_RADIUS.full,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.background,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  viewModeButton: {
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  viewModeButtonActive: {
    backgroundColor: COLORS.primaryLight,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  createButtonText: {
    ...TYPOGRAPHY.bodyStrong,
    color: COLORS.background,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  gridView: {
    gap: SPACING.md,
  },
  tableView: {
    gap: SPACING.sm,
  },
  loadingContainer: {
    padding: SPACING.xl * 2,
    alignItems: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  emptyState: {
    padding: SPACING.xl * 2,
    alignItems: 'center',
    gap: SPACING.md,
  },
  emptyTitle: {
    ...TYPOGRAPHY.title,
    fontFamily: FONT_FAMILY.displayMedium,
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  resetButton: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  resetButtonText: {
    ...TYPOGRAPHY.bodyStrong,
    color: COLORS.primary,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  statsContainer: {
    paddingTop: SPACING.md,
    alignItems: 'center',
  },
  statsText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});
