
import { useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type MowingSchedule = {
  id: string;
  name: string;
  time: string;
  days: number[];
  enabled: boolean;
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ScheduleScreen() {
  const [schedules, setSchedules] = useState<MowingSchedule[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [time, setTime] = useState('09:00');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  const toggleDay = (day: number) => {
    setSelectedDays((previous) =>
      previous.includes(day)
        ? previous.filter((item) => item !== day)
        : [...previous, day]
    );
  };

  const addSchedule = () => {
    const trimmedName = name.trim();
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());

    if (!trimmedName) {
      Alert.alert('Missing name', 'Enter a schedule name.');
      return;
    }

    if (!match) {
      Alert.alert('Invalid time', 'Use 24-hour HH:MM format, such as 09:00 or 18:30.');
      return;
    }

    if (selectedDays.length === 0) {
      Alert.alert('Select days', 'Choose at least one mowing day.');
      return;
    }

    const newSchedule: MowingSchedule = {
      id: `${Date.now()}-${Math.random()}`,
      name: trimmedName,
      time: time.trim(),
      days: [...selectedDays].sort((a, b) => a - b),
      enabled: true,
    };

    setSchedules((previous) => [...previous, newSchedule]);
    setName('');
    setTime('09:00');
    setSelectedDays([]);
    setShowForm(false);
  };

  const toggleSchedule = (id: string) => {
    setSchedules((previous) =>
      previous.map((schedule) =>
        schedule.id === id
          ? { ...schedule, enabled: !schedule.enabled }
          : schedule
      )
    );
  };

  const deleteSchedule = (id: string) => {
    Alert.alert(
      'Delete Schedule',
      'Are you sure you want to delete this schedule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            setSchedules((previous) =>
              previous.filter((schedule) => schedule.id !== id)
            ),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mowing Schedule</Text>
        <Text style={styles.subtitle}>
          Plan automated lawn care - Simulation Mode
        </Text>

        <View style={styles.summaryCard}>
          <Text style={styles.label}>TOTAL SCHEDULES</Text>
          <Text style={styles.summaryNumber}>{schedules.length}</Text>
          <Text style={styles.description}>
            {schedules.filter((item) => item.enabled).length} active schedules
          </Text>
        </View>

        {schedules.length === 0 && (
          <View style={styles.card}>
            <Text style={styles.emptyTitle}>No schedules yet</Text>
            <Text style={styles.description}>
              Create your first mowing schedule below.
            </Text>
          </View>
        )}

        {schedules.map((schedule) => (
          <View key={schedule.id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.scheduleName}>
                {schedule.name}
              </Text>
              <Switch
                value={schedule.enabled}
                onValueChange={() => toggleSchedule(schedule.id)}
                trackColor={{
                  false: '#475569',
                  true: '#22C55E',
                }}
              />
            </View>

            <Text style={styles.scheduleTime}>
              {schedule.time}
            </Text>

            <Text style={styles.description}>
              {schedule.days.map((day) => DAYS[day]).join(' · ')}
            </Text>

            <Text
              style={[
                styles.scheduleStatus,
                !schedule.enabled && styles.inactive,
              ]}
            >
              {schedule.enabled ? 'Enabled' : 'Disabled'}
            </Text>

            <Pressable
              style={styles.deleteButton}
              onPress={() => deleteSchedule(schedule.id)}
            >
              <Text style={styles.deleteText}>Delete Schedule</Text>
            </Pressable>
          </View>
        ))}

        {!showForm ? (
          <Pressable
            style={styles.addButton}
            onPress={() => setShowForm(true)}
          >
            <Text style={styles.addButtonText}>
              + Add Mowing Schedule
            </Text>
          </Pressable>
        ) : (
          <View style={styles.card}>
            <Text style={styles.formTitle}>New Schedule</Text>

            <Text style={styles.fieldLabel}>Schedule Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Morning Lawn Care"
              placeholderTextColor="#64748B"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.fieldLabel}>
              Time (24-hour format)
            </Text>
            <TextInput
              style={styles.input}
              placeholder="09:00"
              placeholderTextColor="#64748B"
              value={time}
              onChangeText={setTime}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
            />

            <Text style={styles.fieldLabel}>Repeat On</Text>
            <View style={styles.daysContainer}>
              {DAYS.map((day, index) => (
                <Pressable
                  key={day}
                  onPress={() => toggleDay(index)}
                  style={[
                    styles.dayButton,
                    selectedDays.includes(index) &&
                      styles.selectedDay,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      selectedDays.includes(index) &&
                        styles.selectedDayText,
                    ]}
                  >
                    {day}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.addButton}
              onPress={addSchedule}
            >
              <Text style={styles.addButtonText}>
                Save Schedule
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setShowForm(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.footer}>
          Demo schedules only. No automatic mower operation
          is configured, and schedules are not saved
          permanently yet.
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
  summaryCard: {
    backgroundColor: '#123524',
    padding: 22,
    borderRadius: 16,
    marginBottom: 18,
  },
  label: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  summaryNumber: {
    color: '#4ADE80',
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: 10,
  },
  description: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#182537',
    padding: 20,
    borderRadius: 16,
    marginBottom: 18,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  scheduleName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  scheduleTime: {
    color: '#4ADE80',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 14,
  },
  scheduleStatus: {
    color: '#4ADE80',
    fontSize: 13,
    marginTop: 10,
    fontWeight: 'bold',
  },
  inactive: {
    color: '#94A3B8',
  },
  deleteButton: {
    backgroundColor: '#44252B',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  deleteText: {
    color: '#F87171',
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#22C55E',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonText: {
    color: '#052E16',
    fontSize: 16,
    fontWeight: 'bold',
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 18,
  },
  fieldLabel: {
    color: '#CBD5E1',
    fontSize: 14,
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#0B1420',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  dayButton: {
    backgroundColor: '#334155',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  selectedDay: {
    backgroundColor: '#22C55E',
  },
  dayText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  selectedDayText: {
    color: '#052E16',
  },
  cancelButton: {
    backgroundColor: '#334155',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footer: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 18,
  },
});
