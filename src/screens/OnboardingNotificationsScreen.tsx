import React from 'react';
import { View, Text, Switch } from 'react-native';
import Button from 'src/components/Button';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import { setNotificationsEnabled } from 'src/storage/OnboardingStore';

export default function OnboardingNotificationsScreen({ navigation }: any) {
  const t = useTokens();
  const [enabled, setEnabled] = React.useState(true);
  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      <AText variant="xl" style={{ marginBottom: t.spacing.lg }}>Stay on track</AText>
      <AText variant="sm" color={t.color.textDim} style={{ marginBottom: t.spacing.xl }}>Enable reminders to keep your streak going.</AText>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: t.spacing.xl }}>
        <Text style={{ color: t.color.text }}>Allow notifications</Text>
        <Switch value={enabled} onValueChange={setEnabled} />
      </View>
      <Button title="Continue" onPress={async () => {
        await setNotificationsEnabled(enabled);
        navigation.navigate('OnboardingAccount');
      }} />
    </View>
  );
}
