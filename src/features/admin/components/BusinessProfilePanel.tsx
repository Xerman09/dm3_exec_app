import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  type AdminBusinessDetail,
  fetchBusinessProfile,
  updateBusinessProfile,
} from '@/api/admin';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function BusinessProfilePanel() {
  const profileQuery = useQuery({
    queryKey: ['admin', 'business'],
    queryFn: fetchBusinessProfile,
  });

  if (profileQuery.isLoading) {
    return <ActivityIndicator color={colors.primary} style={{ paddingVertical: spacing.xl }} />;
  }

  if (!profileQuery.data) {
    return (
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Clinic Profile</Text>
        <Text style={styles.errorText}>Unable to load clinic profile.</Text>
      </View>
    );
  }

  return <BusinessProfileForm key={profileQuery.data.acc_no} initial={profileQuery.data} />;
}

function BusinessProfileForm({ initial }: { initial: AdminBusinessDetail }) {
  const queryClient = useQueryClient();

  const [name, setName] = useState(initial.name);
  const [managerName, setManagerName] = useState(initial.manager_name);
  const [phone, setPhone] = useState(initial.phone);
  const [email, setEmail] = useState(initial.email);
  const [street, setStreet] = useState(initial.street_add);
  const [city, setCity] = useState(initial.city);
  const [stateCode, setStateCode] = useState(initial.state);
  const [zip, setZip] = useState(initial.zip);
  const [npi, setNpi] = useState(initial.npi);

  const mutation = useMutation({
    mutationFn: updateBusinessProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'business'], updated);
      Alert.alert('Saved', 'Clinic profile updated and logged in HIPAA audit trail.');
    },
    onError: (err) => {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Unable to save changes.');
    },
  });

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Clinic Profile</Text>

      <Field label="Business Name" value={name} onChangeText={setName} />
      <Field label="Manager / Owner Name" value={managerName} onChangeText={setManagerName} />
      <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Field label="NPI" value={npi} onChangeText={setNpi} />
      <Field label="Street Address" value={street} onChangeText={setStreet} />
      <View style={styles.row3}>
        <View style={{ flex: 2 }}>
          <Field label="City" value={city} onChangeText={setCity} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="State" value={stateCode} onChangeText={setStateCode} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="ZIP" value={zip} onChangeText={setZip} />
        </View>
      </View>

      <Pressable
        style={[styles.saveBtn, mutation.isPending && { opacity: 0.7 }]}
        disabled={mutation.isPending}
        onPress={() =>
          mutation.mutate({
            name,
            manager_name: managerName,
            phone,
            email,
            npi,
            street_add: street,
            city,
            state: stateCode,
            zip,
          })
        }
      >
        {mutation.isPending ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveBtnText}>Save Clinic Profile</Text>
        )}
      </Pressable>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.textPrimary,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
  },
  field: {
    gap: 4,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  row3: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
