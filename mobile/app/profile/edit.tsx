import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AppHeader } from '@/components/AppHeader';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { fetchProfile, updateProfile } from '@/services/api/campus';
import { Spacing } from '@/theme';

export default function EditProfileScreen() {
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');

  useEffect(() => {
    fetchProfile().then((profile) => {
      setFullName(profile.full_name);
      setBio(profile.bio ?? '');
      setSkills(profile.skills ?? '');
      setInterests(profile.interests ?? '');
    });
  }, []);

  return (
    <>
      <AppHeader title="Edit profile" onBack={() => router.back()} />
      <Screen scroll>
        <View style={styles.form}>
          <AppInput label="Full name" value={fullName} onChangeText={setFullName} />
          <AppInput label="Bio" value={bio} onChangeText={setBio} multiline />
          <AppInput label="Skills" value={skills} onChangeText={setSkills} />
          <AppInput label="Interests" value={interests} onChangeText={setInterests} />
          <AppButton
            label="Save"
            onPress={async () => {
              await updateProfile({ full_name: fullName, bio, skills, interests });
              router.back();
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
