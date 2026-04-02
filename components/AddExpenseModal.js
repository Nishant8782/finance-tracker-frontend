import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Modal, ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme, CATEGORY_COLORS } from '../context/ThemeContext';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Education', 'Utilities', 'Rent', 'Travel', 'Other'];

const AddExpenseModal = ({ visible, onClose, onSubmit, editData = null, loading = false }) => {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editData) {
      setAmount(String(editData.amount));
      setCategory(editData.category);
      setNote(editData.note || '');
      setDate(new Date(editData.date));
    } else {
      setAmount('');
      setCategory('Food');
      setNote('');
      setDate(new Date());
    }
    setErrors({});
  }, [editData, visible]);

  const validate = () => {
    const e = {};
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      e.amount = 'Enter a valid amount';
    }
    if (!category) e.category = 'Select a category';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const selectedDate = date > today ? today : date;
    onSubmit({ amount: parseFloat(amount), category, note, date: selectedDate.toISOString() });
  };

  const formatDate = (d) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>{editData ? 'Edit Expense' : 'Add Expense'}</Text>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Amount */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Amount (₹) *</Text>
            <View style={[styles.inputWrapper, { borderColor: errors.amount ? colors.error : colors.border, backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="cash-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
              />
            </View>
            {errors.amount && <Text style={[styles.error, { color: colors.error }]}>{errors.amount}</Text>}

            {/* Category */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
              {CATEGORIES.map((cat) => {
                const selected = category === cat;
                const catColor = CATEGORY_COLORS[cat] || colors.primary;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catChip,
                      { borderColor: catColor, backgroundColor: selected ? catColor : catColor + '22' },
                    ]}
                  >
                    <Text style={[styles.catText, { color: selected ? '#fff' : catColor }]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Date Picker */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Date</Text>
            <TouchableOpacity
              style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <Text style={[styles.input, { color: colors.text }]}>{formatDate(date)}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                maximumDate={new Date()}
                onChange={(_, selected) => {
                  setShowDatePicker(false);
                  if (selected) setDate(selected);
                }}
              />
            )}

            {/* Note */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>Note (optional)</Text>
            <View style={[styles.inputWrapper, styles.textAreaWrapper, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }]}>
              <TextInput
                style={[styles.input, styles.textArea, { color: colors.text }]}
                placeholder="Add a note..."
                placeholderTextColor={colors.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
                maxLength={200}
              />
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>{editData ? 'Update Expense' : 'Add Expense'}</Text>
              )}
            </TouchableOpacity>
            <View style={styles.bottomPad} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  title: { fontSize: 20, fontWeight: '700' },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 14 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 48,
  },
  textAreaWrapper: { height: 90, alignItems: 'flex-start', paddingTop: 10 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 15 },
  textArea: { textAlignVertical: 'top' },
  error: { fontSize: 12, marginTop: 4 },
  categoryRow: { marginBottom: 4 },
  catChip: {
    borderWidth: 1.5, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 7,
    marginRight: 8, marginBottom: 4,
  },
  catText: { fontSize: 13, fontWeight: '600' },
  submitBtn: {
    height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 24,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  bottomPad: { height: 20 },
});

export default AddExpenseModal;
