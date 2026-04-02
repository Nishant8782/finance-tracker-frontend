import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Platform, Dimensions, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BarChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { expenseAPI } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const toLocalDateStr = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatGroupLabel = (idObj) => {
  const d = new Date(idObj.year, idObj.month - 1, idObj.day);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const HistoryScreen = () => {
  const { colors, isDark } = useTheme();
  const { token, user } = useAuth();

  const [summaryType, setSummaryType] = useState('weekly');
  const [summaryData, setSummaryData] = useState(null);
  const [rangeData, setRangeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rangeLoading, setRangeLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Date range state
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const [fromDate, setFromDate] = useState(firstOfMonth);
  const [toDate, setToDate] = useState(today);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const fetchSummary = useCallback(async (type) => {
    try {
      const data = await expenseAPI.getSummary(token, type);
      setSummaryData(data);
    } catch (e) {
      console.error('Summary fetch error:', e);
    }
  }, [token]);

  const fetchRange = useCallback(async (from, to) => {
    setRangeLoading(true);
    try {
      const data = await expenseAPI.getRange(token, toLocalDateStr(from), toLocalDateStr(to));
      setRangeData(data);
    } catch (e) {
      console.error('Range fetch error:', e);
    } finally {
      setRangeLoading(false);
    }
  }, [token]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchSummary(summaryType), fetchRange(fromDate, toDate)]);
    setLoading(false);
  }, [summaryType, fromDate, toDate]);

  useFocusEffect(useCallback(() => { loadAll(); }, [summaryType]));

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchSummary(summaryType), fetchRange(fromDate, toDate)]);
    setRefreshing(false);
  };

  // Build chart data from summary days
  const buildChartData = () => {
    if (!summaryData?.days || summaryData.days.length === 0) {
      return { labels: [''], datasets: [{ data: [0] }] };
    }
    const days = summaryData.days.slice(-7); // show at most 7 bars
    return {
      labels: days.map((d) => formatGroupLabel(d._id)),
      datasets: [{ data: days.map((d) => d.total) }],
    };
  };

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
    labelColor: (opacity = 1) => colors.textSecondary,
    style: { borderRadius: 16 },
    propsForDots: { r: '5', strokeWidth: '2', stroke: colors.primary },
    barPercentage: 0.6,
  };

  const budget = user?.budget || 10000;
  const spent = summaryData?.grandTotal || 0;
  const remaining = Math.max(0, budget - spent);
  const spentPct = Math.min((spent / budget) * 100, 100);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>History</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>Trends & Analytics</Text>
        </View>

        {/* Summary Type Selector */}
        <View style={[styles.segRow, { backgroundColor: colors.surfaceVariant }]}>
          {['daily', 'weekly', 'monthly'].map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.segBtn, summaryType === type && { backgroundColor: colors.primary }]}
              onPress={() => { setSummaryType(type); fetchSummary(type); }}
            >
              <Text style={[styles.segText, { color: summaryType === type ? '#fff' : colors.textSecondary }]}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} size="large" style={styles.loader} />
        ) : (
          <>
            {/* Budget Progress Card */}
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Budget Overview</Text>
              <View style={styles.budgetRow}>
                <View style={styles.budgetItem}>
                  <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Budget</Text>
                  <Text style={[styles.budgetVal, { color: colors.text }]}>₹{budget.toLocaleString()}</Text>
                </View>
                <View style={styles.budgetItem}>
                  <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Spent</Text>
                  <Text style={[styles.budgetVal, { color: colors.error }]}>₹{spent.toFixed(0)}</Text>
                </View>
                <View style={styles.budgetItem}>
                  <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>Remaining</Text>
                  <Text style={[styles.budgetVal, { color: colors.success }]}>₹{remaining.toFixed(0)}</Text>
                </View>
              </View>
              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View style={[styles.progressFill, { width: `${spentPct}%`, backgroundColor: spentPct > 80 ? colors.error : colors.primary }]} />
              </View>
              <Text style={[styles.progressLabel, { color: colors.textMuted }]}>{spentPct.toFixed(1)}% of budget used</Text>
            </View>

            {/* Chart */}
            {summaryData?.days?.length > 0 ? (
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Spending Trend</Text>
                <BarChart
                  data={buildChartData()}
                  width={SCREEN_WIDTH - 64}
                  height={200}
                  chartConfig={chartConfig}
                  borderRadius={8}
                  showValuesOnTopOfBars
                  fromZero
                  style={{ marginLeft: -8 }}
                />
              </View>
            ) : (
              <View style={[styles.card, styles.emptyChart, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Ionicons name="bar-chart-outline" size={48} color={colors.textMuted} />
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>No data for this period</Text>
              </View>
            )}

            {/* Category Breakdown */}
            {summaryData?.categoryBreakdown?.length > 0 && (
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>By Category</Text>
                {summaryData.categoryBreakdown.map((cat) => (
                  <View key={cat._id} style={styles.catRow}>
                    <Text style={[styles.catName, { color: colors.text }]}>{cat._id}</Text>
                    <Text style={[styles.catAmount, { color: colors.primary }]}>₹{cat.total.toFixed(2)}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {/* Date Range Filter */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Custom Range</Text>
          <View style={styles.rangeRow}>
            <TouchableOpacity style={[styles.dateChip, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]} onPress={() => setShowFromPicker(true)}>
              <Ionicons name="calendar-outline" size={14} color={colors.primary} />
              <Text style={[styles.dateChipText, { color: colors.primary }]}>{fromDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</Text>
            </TouchableOpacity>
            <Ionicons name="arrow-forward" size={16} color={colors.textMuted} />
            <TouchableOpacity style={[styles.dateChip, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]} onPress={() => setShowToPicker(true)}>
              <Ionicons name="calendar-outline" size={14} color={colors.primary} />
              <Text style={[styles.dateChipText, { color: colors.primary }]}>{toDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.applyBtn, { backgroundColor: colors.primary }]}
              onPress={() => fetchRange(fromDate, toDate)}
            >
              <Text style={styles.applyText}>Apply</Text>
            </TouchableOpacity>
          </View>

          {showFromPicker && (
            <DateTimePicker value={fromDate} mode="date" maximumDate={toDate} display="default"
              onChange={(_, d) => { setShowFromPicker(false); if (d) setFromDate(d); }} />
          )}
          {showToPicker && (
            <DateTimePicker value={toDate} mode="date" minimumDate={fromDate} maximumDate={new Date()} display="default"
              onChange={(_, d) => { setShowToPicker(false); if (d) setToDate(d); }} />
          )}

          {rangeLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 12 }} />
          ) : rangeData ? (
            <>
              <View style={[styles.rangeTotalBox, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.rangeTotalLabel, { color: colors.primary }]}>Total for selected range</Text>
                <Text style={[styles.rangeTotalAmt, { color: colors.primary }]}>₹{rangeData.grandTotal?.toFixed(2) || '0.00'}</Text>
              </View>
              {rangeData.days?.map((group, i) => (
                <View key={i} style={[styles.groupBlock, { borderColor: colors.border }]}>
                  <View style={styles.groupHeader}>
                    <Text style={[styles.groupDate, { color: colors.textSecondary }]}>{formatGroupLabel(group._id)}</Text>
                    <Text style={[styles.groupTotal, { color: colors.error }]}>₹{group.total.toFixed(2)}</Text>
                  </View>
                  {group.expenses?.map((exp, j) => (
                    <View key={j} style={styles.expRow}>
                      <Text style={[styles.expCat, { color: colors.text }]}>{exp.category}</Text>
                      <Text style={[styles.expAmt, { color: colors.textSecondary }]}>₹{exp.amount.toFixed(2)}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </>
          ) : null}
        </View>
        <View style={styles.scrollPad} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: Platform.OS === 'ios' ? 56 : 40, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 2 },
  segRow: { flexDirection: 'row', margin: 16, borderRadius: 12, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  segText: { fontSize: 13, fontWeight: '600' },
  loader: { marginTop: 60 },
  card: { margin: 16, marginTop: 0, padding: 16, borderRadius: 18, borderWidth: 1, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  budgetItem: { alignItems: 'center' },
  budgetLabel: { fontSize: 12, marginBottom: 4 },
  budgetVal: { fontSize: 16, fontWeight: '700' },
  progressBar: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: 8, borderRadius: 4 },
  progressLabel: { fontSize: 11, marginTop: 6 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.05)' },
  catName: { fontSize: 14 },
  catAmount: { fontSize: 14, fontWeight: '600' },
  emptyChart: { alignItems: 'center', paddingVertical: 24 },
  emptyText: { marginTop: 10, fontSize: 14 },
  rangeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  dateChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  dateChipText: { fontSize: 13, fontWeight: '600' },
  applyBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  applyText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  rangeTotalBox: { borderRadius: 10, padding: 12, marginBottom: 12 },
  rangeTotalLabel: { fontSize: 12, fontWeight: '600' },
  rangeTotalAmt: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  groupBlock: { borderTopWidth: 1, paddingTop: 8, marginTop: 4, paddingBottom: 4 },
  groupHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  groupDate: { fontSize: 13, fontWeight: '600' },
  groupTotal: { fontSize: 13, fontWeight: '700' },
  expRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2, paddingHorizontal: 8 },
  expCat: { fontSize: 13 },
  expAmt: { fontSize: 13 },
  scrollPad: { height: 20 },
});

export default HistoryScreen;
