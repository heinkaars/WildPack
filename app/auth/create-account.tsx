import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { goHomeFresh } from '../../lib/navigation';
import { Button, Input } from '../../components/ui';
import {
  ActionGroup,
  AuthScreen,
  FieldNote,
  PasswordInput,
  PromptLink,
} from '../../components/AuthScreen';
import { useAuth } from '../../lib/auth';
import { showWelcome } from '../../lib/welcome';

export default function CreateAccountScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const trimmed = email.trim();
  const tooShort = password.length > 0 && password.length < 6;
  // Flag the confirmation once it stops being the start of the password, not
  // while it is still being typed.
  const mismatch = confirm.length > 0 && !password.startsWith(confirm);
  const canSubmit =
    trimmed.includes('@') && password.length >= 6 && confirm === password && !busy;

  async function handleSubmit() {
    setBusy(true);
    setError(null);
    try {
      await signUp(trimmed, password);
      // The account this device has been using is now theirs — same lifelist,
      // same everything, just with a way back into it.
      showWelcome({ kind: 'created', email: trimmed });
      goHomeFresh(router);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setBusy(false);
    }
  }

  return (
    <AuthScreen
      wordmark
      title="Create account"
      subtitle="Create an account to save your lifelist"
      error={error}
      footer={
        <ActionGroup>
          <Button
            label="Create account"
            onPress={handleSubmit}
            disabled={!canSubmit}
            loading={busy}
            style={styles.button}
          />
          <PromptLink
            prompt="Already have an account?"
            action="Sign in"
            onPress={() => router.replace('/auth/sign-in')}
          />
        </ActionGroup>
      }
    >
      <Input
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        accessibilityLabel="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        disabled={busy}
      />
      <PasswordInput
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        accessibilityLabel="Password"
        autoComplete="new-password"
        disabled={busy}
      />
      {tooShort && <FieldNote>At least 6 characters.</FieldNote>}
      <PasswordInput
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Confirm password"
        accessibilityLabel="Confirm password"
        autoComplete="new-password"
        disabled={busy}
        error={mismatch}
        onSubmitEditing={canSubmit ? handleSubmit : undefined}
      />
      {mismatch && <FieldNote tone="error">The passwords don't match.</FieldNote>}
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'stretch' },
});
