import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Platform, Switch, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authAPI, expenseAPI } from '../../services/api';

const ProfileScreen = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, token, logout, updateUser } = useAuth();

  const [dailyReport, setDailyReport] = useState(null);
  const [weeklyReport, setWeeklyReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [budgetInput, setBudgetInput] = useState('');
  const [editingBudget, setEditingBudget] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const [daily, weekly, monthly] = await Promise.all([
        expenseAPI.getSummary(token, 'daily'),
        expenseAPI.getSummary(token, 'weekly'),
        expenseAPI.getSummary(token, 'monthly'),
      ]);
      setDailyReport(daily);
      setWeeklyReport(weekly);
      setMonthlyReport(monthly);
    } catch (e) {
      console.error('Profile reports error:', e);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { loadReports(); }, []));

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const handleUpdateBudget = async () => {
    const val = parseFloat(budgetInput);
    if (!val || val <= 0) {
      Alert.alert('Error', 'Enter a valid budget amount');
      return;
    }
    try {
      const data = await authAPI.updateBudget(token, val);
      await updateUser({ budget: val });
      setEditingBudget(false);
      setBudgetInput('');
      Alert.alert('Success', 'Budget updated successfully');
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to update budget');
    }
  };

  const ReportCard = ({ title, icon, data, color }) => (
    <View style={[styles.reportCard, { backgroundColor: color + '15', borderColor: color + '40' }]}>
      <View style={styles.reportHeader}>
        <View style={[styles.reportIcon, { backgroundColor: color + '25' }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={[styles.reportTitle, { color: colors.text }]}>{title}</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={color} size="small" />
      ) : data ? (
        <>
          <Text style={[styles.reportTotal, { color }]}>₹{data.grandTotal?.toFixed(2) || '0.00'}</Text>
          <Text style={[styles.reportSub, { color: colors.textMuted }]}>
            {data.days?.length || 0} days • {data.categoryBreakdown?.[0]?._id || 'No data'} is top
          </Text>
        </>
      ) : (
        <Text style={[styles.reportNone, { color: colors.textMuted }]}>No data</Text>
      )}
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.heroSection, { backgroundColor: colors.primary }]}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
        </View>
        <Text style={styles.heroName}>{user?.name || 'User'}</Text>
        <Text style={styles.heroEmail}>{user?.email || ''}</Text>
        <View style={[styles.budgetBadge, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
          <Ionicons name="wallet-outline" size={14} color="#fff" />
          <Text style={styles.budgetBadgeText}>Budget: ₹{user?.budget?.toLocaleString() || '10,000'}</Text>
        </View>
      </View>

      {/* Theme toggle */}
      <View style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.settingLeft}>
          <View style={[styles.settingIcon, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name={isDark ? 'moon' : 'sunny'} size={18} color={colors.primary} />
          </View>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: colors.border, true: colors.primary + '66' }}
          thumbColor={isDark ? colors.primary : colors.textMuted}
        />
      </View>

      {/* Reports */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Reports</Text>
      <View style={styles.reportsGrid}>
        <ReportCard title="Today" icon="today-outline" data={dailyReport} color={colors.primary} />
        <ReportCard title="This Week" icon="calendar-outline" data={weeklyReport} color={colors.accent} />
      </View>
      <View style={styles.reportsGrid}>
        <ReportCard title="This Month" icon="bar-chart-outline" data={monthlyReport} color={colors.success} />
      </View>

      {/* Settings cards */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings</Text>

      {/* Budget */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.settingIcon, { backgroundColor: colors.successLight }]}>
            <Ionicons name="cash-outline" size={18} color={colors.success} />
          </View>
          <Text style={[styles.cardLabel, { color: colors.text }]}>Monthly Budget</Text>
          <TouchableOpacity onPress={() => setEditingBudget((v) => !v)}>
            <Ionicons name={editingBudget ? 'close' : 'pencil'} size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
        {editingBudget && (
          <View style={styles.budgetEdit}>
            <View style={[styles.budgetInput, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.rupeeSign, { color: colors.textMuted }]}>₹</Text>
              <TextInput
                style={{ flex: 1, fontSize: 15, color: colors.text }}
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="decimal-pad"
                placeholder={String(user?.budget || '10000')}
                placeholderTextColor={colors.textMuted}
              />
            </View>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleUpdateBudget}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: colors.errorLight, borderColor: colors.error + '40' }]}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.error} />
        <Text style={[styles.logoutText, { color: colors.error }]}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.scrollPad} />
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1 },
  heroSection: {
    paddingTop: Platform.OS === 'ios' ? 60 : 44, paddingBottom: 32,
    alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 32, fontWeight: '800', color: '#fff' },
  heroName: { fontSize: 22, fontWeight: '800', color: '#fff' },
  heroEmail: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  budgetBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 12 },
  budgetBadgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    margin: 16, marginTop: 16, padding: 16, borderRadius: 16, borderWidth: 1,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginHorizontal: 16, marginBottom: 10, marginTop: 4 },
  reportsGrid: { flexDirection: 'row', marginHorizontal: 16, gap: 10, marginBottom: 10 },
  reportCard: { flex: 1, padding: 14, borderRadius: 16, borderWidth: 1 },
  reportHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  reportIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  reportTitle: { fontSize: 13, fontWeight: '600' },
  reportTotal: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  reportSub: { fontSize: 11 },
  reportNone: { fontSize: 12 },
  card: { marginHorizontal: 16, marginBottom: 12, padding: 16, borderRadius: 16, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  budgetEdit: { flexDirection: 'row', gap: 10, marginTop: 12 },
  budgetInput: { flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 10, height: 44 },
  rupeeSign: { fontSize: 16, marginRight: 4 },
  saveBtn: { paddingHorizontal: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    margin: 16, padding: 16, borderRadius: 16, borderWidth: 1,
  },
  logoutText: { fontSize: 16, fontWeight: '700' },
  scrollPad: { height: 30 },
});

export default ProfileScreen;
