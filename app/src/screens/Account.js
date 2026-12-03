import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, Button, IconButton, Icon } from '../ui';
import { supabase } from '../supabase';

export default function Account({ nav, params, user }) {
  const [mode, setMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(true);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <View style={{ flex: 1, padding: 20 }}>
        <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} />
        <Text style={[T.h1, { marginTop: 24 }]}>{user.user_metadata?.full_name || 'Your account'}</Text>
        <Text style={[T.muted, { marginTop: 6 }]}>{user.email}</Text>
        <Text style={[T.body, { marginTop: 20, color: C.muted, lineHeight: 22 }]}>
          {user.user_metadata?.marketing_consent ? 'You will get an email when new surahs and lessons are added.' : 'You have chosen not to receive update emails.'}
        </Text>
        <Button title="Sign out" kind="ghost" style={{ marginTop: 28 }} onPress={() => supabase.auth.signOut()} />
      </View>
    );
  }

  const submit = async () => {
    setMsg(''); setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim(), marketing_consent: consent } } });
        if (error) throw error;
        if (!data.session) setMsg('Check your inbox to confirm your email, then sign in.');
        else nav.back();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        nav.back();
      }
    } catch (e) { setMsg(e.message || 'Something went wrong'); } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <LinearGradient colors={[C.plum, '#14141B', C.bg]} locations={[0, 0.45, 1]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
          <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} />
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <Text style={[T.arabic, { fontSize: 36, lineHeight: 56, color: C.gold }]}>مَا وَرَاءَ الآيَة</Text>
            <Text style={[T.h1, { fontSize: 30, marginTop: 6 }]}>Beyond the Ayah</Text>
            <Text style={[T.muted, { fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22 }]}>
              {params?.reason === 'download' ? 'Create a free account to download lessons for offline listening.' : 'Create a free account to download lessons and keep your place.'}
            </Text>
          </View>
          {mode === 'signup' && (<><Text style={st.label}>Name</Text><TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={C.faint} style={st.field} autoComplete="name" /></>)}
          <Text style={st.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={C.faint} style={st.field} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          <Text style={st.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} placeholder="At least 6 characters" placeholderTextColor={C.faint} style={st.field} secureTextEntry autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          {mode === 'signup' && (
            <Pressable onPress={() => setConsent(!consent)} style={st.check} accessibilityRole="checkbox" accessibilityState={{ checked: consent }}>
              <View style={[st.box, consent && { backgroundColor: C.gold, borderColor: C.gold }]}>{consent && <Icon name="tick" size={16} color={C.onGold} width={2.4} />}</View>
              <Text style={[T.muted, { flex: 1, lineHeight: 19 }]}>Email me when new surahs and lessons are added</Text>
            </Pressable>
          )}
          {!!msg && <Text style={{ color: C.goldSoft, fontFamily: F.body, marginTop: 14 }}>{msg}</Text>}
          <Button title={busy ? 'Please wait…' : mode === 'signup' ? 'Create free account' : 'Sign in'} disabled={busy || !email || password.length < 6} onPress={submit} style={{ marginTop: 22 }} />
          <Pressable onPress={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMsg(''); }} style={{ padding: 14, alignItems: 'center' }}>
            <Text style={{ fontFamily: F.medium, color: C.gold }}>{mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}</Text>
          </Pressable>
          <Pressable onPress={nav.back} style={{ padding: 8, alignItems: 'center' }}><Text style={T.muted}>Not now, just listen</Text></Pressable>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}
const st = StyleSheet.create({
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  label: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 16, marginBottom: 6 },
  field: { height: 52, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16, color: C.text, fontFamily: F.body, fontSize: 15 },
  check: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 18, minHeight: 44 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
});
