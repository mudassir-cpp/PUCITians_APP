import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { submitVerification } from '@/services/api/campus';
import { ApiError } from '@/services/api/client';
import { Spacing } from '@/theme';

export default function VerifyScreen() {
  const [department, setDepartment] = useState('Software Engineering');
  const [program, setProgram] = useState('BSE');
  const [semester, setSemester] = useState('5');
  const [batch, setBatch] = useState('2024');
  const [roll, setRoll] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  return (
    <>
      <AppHeader title="University verification" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppText tone="secondary">Roll number stays private unless you choose to share it.</AppText>
          <AppInput label="Department" value={department} onChangeText={setDepartment} />
          <AppInput label="Degree program" value={program} onChangeText={setProgram} />
          <AppInput label="Semester" value={semester} onChangeText={setSemester} />
          <AppInput label="Admission batch" value={batch} onChangeText={setBatch} />
          <AppInput label="Roll number" value={roll} onChangeText={setRoll} />
          {message ? <AppText tone="secondary">{message}</AppText> : null}
          <AppButton
            label="Submit for review"
            onPress={async () => {
              try {
                await submitVerification({
                  department,
                  degree_program: program,
                  semester,
                  admission_batch: batch,
                  roll_number: roll || null,
                });
                setMessage('Submitted. An administrator can approve this request.');
              } catch (err) {
                setMessage(err instanceof ApiError ? err.message : 'Could not submit verification.');
              }
            }}
          />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.md },
});
