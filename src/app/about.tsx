import { Image, ScrollView, StyleSheet, Text } from 'react-native';

import { STORE } from '@/constants/store';
import { Colors, Spacing } from '@/constants/theme';

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
      <Text style={styles.text}>
        MJtea is a small shop for milk tea, coffee, tea and fresh pastries. With this app you can
        look at the menu, make your drink the way you like it and order ahead, so it is ready when
        you arrive.
      </Text>
      <Text style={styles.heading}>Opening hours</Text>
      <Text style={styles.text}>{STORE.openingHours}</Text>
      <Text style={styles.heading}>Address</Text>
      <Text style={styles.text}>{STORE.address}</Text>
      <Text style={styles.heading}>Contact</Text>
      <Text style={styles.text}>
        {STORE.phone}
        {'\n'}
        {STORE.email}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.lg, gap: Spacing.sm },
  logo: { width: 200, height: 200, alignSelf: 'center' },
  heading: { fontSize: 17, fontWeight: '700', color: Colors.text, marginTop: Spacing.sm },
  text: { fontSize: 15, lineHeight: 22, color: Colors.textMuted },
});
