import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthHero } from '@/components/AuthHero';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { fonts, theme } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import type { AuthStackParamList } from '@/navigation/AuthStack';
import { getApiErrorMessage } from '@/services/backendApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CadastroScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validate = () => {
    if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) return 'Preencha todos os campos.';
    if (!EMAIL_REGEX.test(email.trim())) return 'Email inválido.';
    if (senha.length < 6) return 'A senha deve ter no mínimo 6 caracteres.';
    if (senha !== confirmarSenha) return 'As senhas não conferem.';
    return null;
  };

  const handleCreate = async () => {
    const error = validate();
    if (error) {
      setErrorMessage(error);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      await signUp(nome.trim(), email.trim(), senha);
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setErrorMessage(msg === 'Email já cadastrado' ? 'Este email já está em uso.' : msg);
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
        <AuthHero compact title="Criar conta" subtitle="Leva menos de um minuto." />

        <View style={styles.form}>
          <Input
            label="Nome"
            placeholder="Seu nome"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
          />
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
            placeholder="Mínimo de 6 caracteres"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />
          <Input
            label="Confirmar senha"
            placeholder="Digite a senha novamente"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={handleCreate}
          />

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <View style={{ marginTop: 8 }}>
            <Button label="Criar conta" onPress={handleCreate} loading={loading} />
          </View>

          <Text style={styles.switchText}>
            Já tem conta?{' '}
            <Text style={styles.switchLink} onPress={() => navigation.navigate('Login')} accessibilityRole="link">
              Entrar
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  form: { flex: 1, paddingHorizontal: 28, paddingTop: 28, gap: 16 },
  switchText: { fontFamily: fonts.body, fontSize: 14, color: theme.textSecondary, textAlign: 'center' },
  switchLink: { color: theme.primary, fontFamily: fonts.bodyBold },
  errorText: { fontFamily: fonts.body, fontSize: 13, color: theme.statusUnavailableText, textAlign: 'center' },
});
