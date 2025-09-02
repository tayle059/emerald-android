import React from 'react';
import { View, Text, TextInput } from 'react-native';
import Button from 'src/components/Button';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { setEmail as persistEmail } from 'src/storage/OnboardingStore';

export default function OnboardingAccountScreen({ navigation }: any) {
  const t = useTokens();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      <AText variant="xl" style={{ marginBottom: t.spacing.lg }}>Create your account</AText>
      <TextInput placeholder="Email" placeholderTextColor={t.color.textDim} value={email} onChangeText={setEmail} style={{ color: t.color.text, backgroundColor: t.color.card, padding: t.spacing.lg, borderRadius: t.radii.md, marginBottom: t.spacing.lg }} autoCapitalize="none" keyboardType="email-address" />
      <TextInput placeholder="Password" placeholderTextColor={t.color.textDim} value={password} onChangeText={setPassword} secureTextEntry style={{ color: t.color.text, backgroundColor: t.color.card, padding: t.spacing.lg, borderRadius: t.radii.md, marginBottom: t.spacing.lg }} />
      <Button title="Continue" onPress={async () => {
        if (email) await persistEmail(email);
        navigation.navigate('Paywall');
      }} />
      <AText variant="sm" color={t.color.textDim} style={{ textAlign: 'center', marginTop: t.spacing.lg }}>By continuing you agree to Terms & Privacy</AText>
    </View>
  );
}
