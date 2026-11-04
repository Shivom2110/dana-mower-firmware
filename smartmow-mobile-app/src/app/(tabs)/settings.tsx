
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const [maxSpeed, setMaxSpeed] = useState(35);
  const [mowerAddress, setMowerAddress] = useState('/mower');
  const [notifications, setNotifications] = useState(true);
  const [autoReturn, setAutoReturn] = useState(true);
  const [obstacleDetection, setObstacleDetection] = useState(true);

  // Placeholder diagnostics based on the website screenshot.
  // These are not live hardware readings.
  const connectionStatus = 'Offline';
  const canBusStatus = '—';
  const inverterStatus = 'No data';
  const lastMessage = 'Mower not reachable at proxy /mower';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          Drive configuration and diagnostics
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Drive Configuration
          </Text>

          <View style={styles.row}>
            <Text style={styles.settingText}>
              Maximum Speed
            </Text>
            <Text style={styles.greenValue}>
              {maxSpeed}%
            </Text>
          </View>

          <View style={styles.speedTrack}>
            <View
              style={[
                styles.speedFill,
                { width: `${maxSpeed}%` },
              ]}
            />
          </View>

          <View style={styles.speedButtons}>
            <Pressable
              style={styles.adjustButton}
              onPress={() =>
                setMaxSpeed(Math.max(0, maxSpeed - 5))
              }
            >
              <Text style={styles.adjustText}>−</Text>
            </Pressable>

            <Pressable
              style={styles.adjustButton}
              onPress={() =>
                setMaxSpeed(Math.min(100, maxSpeed + 5))
              }
            >
              <Text style={styles.adjustText}>+</Text>
            </Pressable>
          </View>

          <View style={styles.diagnosticRow}>
            <Text style={styles.mutedText}>Inverters</Text>
            <Text style={styles.value}>
              {inverterStatus}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Connection</Text>

          <Text style={styles.fieldLabel}>
            Mower Address
          </Text>

          <TextInput
            style={styles.input}
            value={mowerAddress}
            onChangeText={setMowerAddress}
            placeholder="/mower"
            placeholderTextColor="#64748B"
            autoCapitalize="none"
          />

          <View style={styles.diagnosticRow}>
            <Text style={styles.mutedText}>Status</Text>
            <Text style={styles.offline}>
              {connectionStatus}
            </Text>
          </View>

          <View style={styles.diagnosticRow}>
            <Text style={styles.mutedText}>CAN Bus</Text>
            <Text style={styles.value}>
              {canBusStatus}
            </Text>
          </View>

          <View style={styles.messageSection}>
            <Text style={styles.mutedText}>
              Last Message
            </Text>
            <Text style={styles.message}>
              {lastMessage}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View style={styles.row}>
            <Text style={styles.settingText}>
              Notifications
            </Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ true: '#22C55E' }}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.settingText}>
              Automatic Return to Dock
            </Text>
            <Switch
              value={autoReturn}
              onValueChange={setAutoReturn}
              trackColor={{ true: '#22C55E' }}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.settingText}>
              Obstacle Detection
            </Text>
            <Switch
              value={obstacleDetection}
              onValueChange={setObstacleDetection}
              trackColor={{ true: '#22C55E' }}
            />
          </View>
        </View>

        <Text style={styles.footer}>
          Simulation Mode — Diagnostics are not connected
          to the physical mower.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1420',
  },
  content: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 50,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#182537',
    padding: 20,
    borderRadius: 16,
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  settingText: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
  greenValue: {
    color: '#4ADE80',
    fontSize: 18,
    fontWeight: 'bold',
  },
  speedTrack: {
    height: 10,
    backgroundColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
  },
  speedFill: {
    height: '100%',
    backgroundColor: '#22C55E',
  },
  speedButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 22,
  },
  adjustButton: {
    backgroundColor: '#334155',
    width: 52,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustText: {
    color: '#FFFFFF',
    fontSize: 26,
  },
  diagnosticRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingVertical: 16,
    gap: 12,
  },
  mutedText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  offline: {
    color: '#F87171',
    fontSize: 14,
    fontWeight: 'bold',
  },
  fieldLabel: {
    color: '#CBD5E1',
    fontSize: 14,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#0B1420',
    borderWidth: 1,
    borderColor: '#334155',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 16,
  },
  messageSection: {
    marginTop: 18,
    gap: 8,
  },
  message: {
    color: '#FBBF24',
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
});
