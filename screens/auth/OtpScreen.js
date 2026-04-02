import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const OtpScreen = ({ route, navigation }) => {
  const { email, name } = route.params;
  const { colors } = useTheme();
  const { login } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const inputRefs = useRef([]);

  const handleOtpChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const data = await authAPI.verifyOtp(email, otpCode);
      if (data.success) {
        await login(data.token, data.user);
      } else {
        Alert.alert('Invalid OTP', data.message || 'Verification failed');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      const data = await authAPI.resendOtp(email);
      Alert.alert('OTP Sent', data.message || 'New OTP sent to your email');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error) {
      Alert.alert('Error', error.message || 'Unable to resend OTP');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Back */}
      <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.surfaceVariant }]} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={20} color={colors.text} />
      </TouchableOpacity>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={[styles.heroCircle, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="shield-checkmark" size={42} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Verify Email</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Enter the 6-digit code sent to
        </Text>
        <Text style={[styles.email, { color: colors.primary }]}>{email}</Text>
      </View>

      {/* OTP Inputs */}
      <View style={styles.otpRow}>
        {otp.map((digit, i) => (
          <TextInput
            key={i}
            ref={(ref) => (inputRefs.current[i] = ref)}
            style={[
              styles.otpInput,
              {
                borderColor: digit ? colors.primary : colors.border,
                backgroundColor: digit ? colors.primaryLight : colors.surfaceVariant,
                color: colors.text,
              },
            ]}
            maxLength={1}
            keyboardType="number-pad"
            value={digit}
            onChangeText={(text) => handleOtpChange(text, i)}
            onKeyPress={(e) => handleKeyPress(e, i)}
            textAlign="center"
          />
        ))}
      </View>

      {/* Verify Button */}
      <TouchableOpacity
        style={[styles.btn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verify & Continue</Text>}
      </TouchableOpacity>

      {/* Resend */}
      <View style={styles.resendRow}>
        <Text style={[styles.resendText, { color: colors.textSecondary }]}>Didn't receive the code? </Text>
        <TouchableOpacity onPress={handleResend} disabled={resendLoading}>
          {resendLoading
            ? <ActivityIndicator size="small" color={colors.primary} />
            : <Text style={[styles.resendLink, { color: colors.primary }]}>Resend</Text>
          }
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
  backBtn: { marginTop: 56, marginBottom: 32, width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', marginBottom: 40 },
  heroCircle: { width: 90, height: 90, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14 },
  email: { fontSize: 15, fontWeight: '700', marginTop: 4 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 36 },
  otpInput: { width: 50, height: 58, borderWidth: 2, borderRadius: 14, fontSize: 22, fontWeight: '700' },
  btn: { height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  resendText: { fontSize: 14 },
  resendLink: { fontSize: 14, fontWeight: '700' },
});

export default OtpScreen;
