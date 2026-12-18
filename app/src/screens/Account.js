import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, Button, IconButton, Icon } from '../ui';
import { reciterLabel } from '../reciters';
import { supabase } from '../supabase';
import { themeChoice, setTheme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

function Appearance() {
  const opts = [['dark', 'Dark'], ['light', 'Light'], ['system', 'Phone setting']];
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={[T.eyebrow, { color: C.faint }]}>Appearance</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        {opts.map(([k, l]) => (
          <Pressable key={k} onPress={() => k !== themeChoice && setTheme(k)} accessibilityRole="radio" accessibilityState={{ selected: themeChoice === k }}
            style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1,
              borderColor: themeChoice === k ? C.gold : C.line, backgroundColor: themeChoice === k ? C.gold : C.surface }}>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: themeChoice === k ? C.onGold : C.text }}>{l}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function ReciterRow({ nav }) {
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={[T.eyebrow, { color: C.faint }]}>Reciter</Text>
      <Pressable onPress={() => nav.push('Reciter')} accessibilityRole="button"
        style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface }}>
        <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.text }}>{reciterLabel()}</Text>
        <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.gold }}>Change ›</Text>
      </Pressable>
    </View>
  );
}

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
        <Appearance />
        <ReciterRow nav={nav} />
        <Button title="Sign out" kind="ghost" style={{ marginTop: 28 }} onPress={() => supabase.auth.signOut()} />
      </View>
    );
  }

  const google = async () => {
    setBusy(true); setMsg('');
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: 'https://bta.thedifferencedigital.com/app/' } });
    if (error) { setMsg(error.message); setBusy(false); }
  };
  const submit = async () => {
    setMsg(''); setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: 'https://bta.thedifferencedigital.com/app/', data: { full_name: name.trim(), marketing_consent: consent } } });
        if (error) throw error;
        if (!data.session) setMsg('Almost done! We sent a confirmation link to your email (check spam too). Tap it, then sign in here.');
        else nav.back();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        nav.back();
      }
    } catch (e) {
      const m = (e && e.message) || '';
      if (/rate limit/i.test(m)) setMsg('Too many sign-ups right now. Please try again in a little while.');
      else if (/already registered/i.test(m)) setMsg('This email already has an account. Tap "Sign in" below.');
      else if (/not confirmed/i.test(m)) setMsg('Please confirm your email first (check your inbox and spam folder), then sign in.');
      else if (/invalid login/i.test(m)) setMsg('Email or password is incorrect.');
      else setMsg(m || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <LinearGradient colors={[C.plum, C.bg, C.bg]} locations={[0, 0.45, 1]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
          <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} />
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <Text style={[T.arabic, { fontSize: 36, lineHeight: 56, color: C.gold }]}>مَا وَرَاءَ الآيَة</Text>
            <Text style={[T.h1, { fontSize: 30, marginTop: 6 }]}>Beyond the Ayah</Text>
            <Text style={[T.muted, { fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22 }]}>
              {params?.reason === 'download' ? 'Create a free account to download lessons for offline listening.' : params?.reason === 'welcome' ? 'Assalamu alaikum. Create a free account to save your progress, download lessons and hear when new ones arrive.' : 'Create a free account to download lessons and keep your place.'}
            </Text>
          </View>
          {GOOGLE_SIGN_IN && (<>
            <Pressable onPress={google} disabled={busy} style={st.google} accessibilityRole="button" accessibilityLabel="Continue with Google">
              <Text style={{ fontFamily: F.semi, fontSize: 17, color: '#4285F4' }}>G</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: '#1F1F1F' }}>Continue with Google</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}><View style={{ flex: 1, height: 1, backgroundColor: C.line }} /><Text style={[T.muted, { fontSize: 12 }]}>or with email</Text><View style={{ flex: 1, height: 1, backgroundColor: C.line }} /></View>
          </>)}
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
          <Pressable onPress={() => { AsyncStorage.setItem('bta.signupSkip', String(Date.now())).catch(() => {}); nav.back(); }} style={{ padding: 8, alignItems: 'center' }}><Text style={T.muted}>Not now, just listen</Text></Pressable>
          <Appearance />
          <ReciterRow nav={nav} />
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}
// Turn on once Google is enabled in Supabase (Authentication → Providers → Google).
const GOOGLE_SIGN_IN = false;

const st = StyleSheet.create({
  google: { height: 52, borderRadius: 26, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DADCE0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 18 },
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  label: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 16, marginBottom: 6 },
  field: { height: 52, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16, color: C.text, fontFamily: F.body, fontSize: 15 },
  check: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 18, minHeight: 44 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
});
