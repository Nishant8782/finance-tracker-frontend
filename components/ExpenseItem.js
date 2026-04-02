import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, CATEGORY_COLORS } from '../context/ThemeContext';

const ExpenseItem = ({ expense, onEdit, onDelete }) => {
  const { colors } = useTheme();
  const categoryColor = CATEGORY_COLORS[expense.category] || colors.primary;

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete this ₹${expense.amount.toFixed(2)} expense?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(expense._id) },
      ]
    );
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Category pill */}
      <View style={[styles.categoryDot, { backgroundColor: categoryColor + '22' }]}>
        <View style={[styles.dot, { backgroundColor: categoryColor }]} />
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.category, { color: colors.text }]}>{expense.category}</Text>
        {expense.note ? (
          <Text style={[styles.note, { color: colors.textSecondary }]} numberOfLines={1}>
            {expense.note}
          </Text>
        ) : null}
        <Text style={[styles.time, { color: colors.textMuted }]}>{formatTime(expense.date)}</Text>
      </View>

      {/* Amount + Actions */}
      <View style={styles.right}>
        <Text style={[styles.amount, { color: colors.error }]}>
          -₹{expense.amount.toFixed(2)}
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => onEdit(expense)}
            style={[styles.actionBtn, { backgroundColor: colors.primaryLight }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="pencil" size={13} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={[styles.actionBtn, { backgroundColor: colors.errorLight, marginLeft: 6 }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash" size={13} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryDot: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  info: {
    flex: 1,
  },
  category: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  note: {
    fontSize: 13,
    marginBottom: 2,
  },
  time: {
    fontSize: 11,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
  },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ExpenseItem;
