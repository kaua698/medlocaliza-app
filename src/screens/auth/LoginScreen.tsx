import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthHero } from '@/components/AuthHero';
import { Button } from '@/components/ui/Button';
import { InfoNote } from '@/components/ui/InfoNote';
import { Input } from '@/components/ui/Input';
import { fonts, theme } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import type { AuthStackParamList } from '@/navigation/AuthStack';
import { getApiErrorMessage } from '@/services/backendApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    const e = email.trim();

    if (!e || !senha) {
      setErrorMessage('Informe email e senha.');
      return;
    }
    if (!EMAIL_REGEX.test(e)) {
      setErrorMessage('Email inválido.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      await signIn(e, senha);
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <AuthHero
          title={'Seu remédio,\nna rede pública\nmais perto.'}
          subtitle="Estoque das farmácias municipais do Recife, atualizado todo dia."
        />

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="seu@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />

          <Input
            label="Senha"
            placeholder="Sua senha"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            autoComplete="password"
            textContentType="password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <View style={{ marginTop: 8 }}>
            <Button label="Entrar" onPress={handleLogin} loading={loading} />
          </View>

          <Text style={styles.switchText}>
            Não tem conta?{' '}
            <Text style={styles.switchLink} onPress={() => navigation.navigate('Cadastro')} accessibilityRole="link">
              Cadastre-se
            </Text>
          </Text>

          <View style={{ marginTop: 'auto', paddingTop: 24 }}>
            <InfoNote>Dados abertos da Prefeitura do Recife. Confirme na unidade antes de ir.</InfoNote>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  form: { flex: 1, paddingHorizontal: 28, paddingTop: 32, gap: 18 },
  switchText: { fontFamily: fonts.body, fontSize: 14, color: theme.textSecondary, textAlign: 'center' },
  switchLink: { color: theme.primary, fontFamily: fonts.bodyBold },
  errorText: { fontFamily: fonts.body, fontSize: 13, color: theme.statusUnavailableText, textAlign: 'center' },
});
