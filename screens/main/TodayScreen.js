import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { expenseAPI } from '../../services/api';
import ExpenseItem from '../../components/ExpenseItem';
import AddExpenseModal from '../../components/AddExpenseModal';

const toLocalDateStr = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const TodayScreen = () => {
  const { colors, isDark } = useTheme();
  const { token } = useAuth();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchExpenses = useCallback(async (date) => {
    try {
      const dateStr = toLocalDateStr(date);
      const data = await expenseAPI.getByDate(token, dateStr);
      setExpenses(data.expenses || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error('Fetch expenses error:', e);
    }
  }, [token]);

  const loadData = useCallback(async (date) => {
    setLoading(true);
    await fetchExpenses(date);
    setLoading(false);
  }, [fetchExpenses]);

  // Reload when tab focuses
  useFocusEffect(
    useCallback(() => {
      loadData(selectedDate);
    }, [selectedDate])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchExpenses(selectedDate);
    setRefreshing(false);
  };

  const handleDateChange = (_, date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      loadData(date);
    }
  };

  const handleAddExpense = async (data) => {
    setModalLoading(true);
    try {
      if (editExpense) {
        await expenseAPI.edit(token, editExpense._id, data);
      } else {
        await expenseAPI.add(token, data);
      }
      setModalVisible(false);
      setEditExpense(null);
      await fetchExpenses(selectedDate);
    } catch (e) {
      console.error('Add/edit expense error:', e);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await expenseAPI.delete(token, id);
      await fetchExpenses(selectedDate);
    } catch (e) {
      console.error('Delete expense error:', e);
    }
  };

  const handleEdit = (expense) => {
    setEditExpense(expense);
    setModalVisible(true);
  };

  const isToday = toLocalDateStr(selectedDate) === toLocalDateStr(new Date());

  const formatHeader = (date) => {
    if (isToday) return 'Today';
    return date.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatFullDate = (date) =>
    date.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{formatHeader(selectedDate)}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{formatFullDate(selectedDate)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.dateBtn, { backgroundColor: colors.primaryLight }]}
          onPress={() => setShowDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          onChange={handleDateChange}
        />
      )}

      {/* Total Card */}
      <View style={[styles.totalCard, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.totalLabel}>Total Spent</Text>
          <Text style={styles.totalAmount}>₹{total.toFixed(2)}</Text>
        </View>
        <View style={[styles.totalIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Ionicons name="receipt-outline" size={28} color="#fff" />
        </View>
      </View>

      {/* Expenses List */}
      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          renderItem={({ item }) => (
            <ExpenseItem expense={item} onEdit={handleEdit} onDelete={handleDelete} />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="receipt-outline" size={60} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No expenses for this date</Text>
              <Text style={[styles.emptyHint, { color: colors.textMuted }]}>Tap + to add an expense</Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => { setEditExpense(null); setModalVisible(true); }}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <AddExpenseModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditExpense(null); }}
        onSubmit={handleAddExpense}
        editData={editExpense}
        loading={modalLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : 40, paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  dateBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  totalCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    margin: 16, padding: 20, borderRadius: 20,
    elevation: 4, shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 4 },
  totalAmount: { color: '#fff', fontSize: 30, fontWeight: '800' },
  totalIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  loader: { flex: 1, marginTop: 60 },
  empty: { flex: 1, alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptyHint: { fontSize: 13, marginTop: 6 },
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 58, height: 58, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    elevation: 8, shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8,
  },
});

export default TodayScreen;
