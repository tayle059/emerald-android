import React from 'react';
import { View, Text, Linking, Pressable, ScrollView } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import Button from 'src/components/Button';
import PlanTile from 'src/components/PlanTile';
import BenefitRow from 'src/components/BenefitRow';
import TestimonialsRow from 'src/components/TestimonialsRow';
import * as Haptics from 'expo-haptics';
import { setCompleted } from 'src/storage/OnboardingStore';
import AText from 'src/components/AText';
import Card from 'src/components/Card';

export default function PaywallScreen({ navigation }: any) {
  const t = useTokens();
  const [plan, setPlan] = React.useState<'annual' | 'monthly'>('annual');
  const testimonials = [
    { quote: 'Best sleep I have had in years.', author: 'Avery' },
    { quote: 'The daily sessions keep me grounded.', author: 'Jordan' }
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.color.surface }} contentContainerStyle={{ padding: t.spacing.xl }}>
      <Text style={{ color: t.color.text, fontSize: 28, marginBottom: t.spacing.sm }}>Unlock Emerald</Text>
      <Text style={{ color: t.color.textDim, marginBottom: t.spacing.lg }}>7‑day free trial • Cancel anytime</Text>

      <View style={{ gap: t.spacing.lg }}>
        <PlanTile title="Annual" price="$29.99/year" subline="Best value" best selected={plan==='annual'} onPress={() => { Haptics.selectionAsync(); setPlan('annual'); }} />
        <PlanTile title="Monthly" price="$2.99/month" selected={plan==='monthly'} onPress={() => { Haptics.selectionAsync(); setPlan('monthly'); }} />
      </View>

      <View style={{ height: t.spacing.xl }} />

      <AText variant="lg" style={{ marginBottom: t.spacing.md }}>What you get</AText>
      <Card elevated blurred style={{ padding: t.spacing.lg, marginBottom: t.spacing.lg }}>
        <BenefitRow text="Hundreds of meditations and sleep stories" />
        <BenefitRow text="Daily sessions tailored to your goals" />
        <BenefitRow text="Offline downloads for flights and travel" />
        <BenefitRow text="Progress tracking and gentle reminders" />
      </Card>

      <AText variant="lg" style={{ marginBottom: t.spacing.md }}>What people say</AText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: t.spacing.xl }}>
        <TestimonialsRow items={testimonials} />
      </ScrollView>

      <Button title={`Start free trial (${plan === 'annual' ? 'Annual' : 'Monthly'})`} onPress={async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await setCompleted(true);
        navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      }} />

      <View style={{ alignItems: 'center', marginTop: t.spacing.lg }}>
        <Pressable onPress={() => Haptics.selectionAsync()} accessibilityRole="button">
          <Text style={{ color: t.color.textDim }}>Restore purchases</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', marginTop: t.spacing.sm }}>
          <Pressable onPress={() => Linking.openURL('https://example.com/terms')}><Text style={{ color: t.color.textDim }}>Terms</Text></Pressable>
          <Text style={{ color: t.color.textDim }}>&nbsp;•&nbsp;</Text>
          <Pressable onPress={() => Linking.openURL('https://example.com/privacy')}><Text style={{ color: t.color.textDim }}>Privacy</Text></Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
