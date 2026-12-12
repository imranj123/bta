import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet, BackHandler, ActivityIndicator, AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces';
import { Amiri_400Regular } from '@expo-google-fonts/amiri';
import { C, F } from './src/theme';
import { Icon, PlayIcon, PauseIcon } from './src/ui';
import { PlayerProvider, usePlayer } from './src/player';
import { supabase } from './src/supabase';
import { refreshCatalog } from './src/catalog';
import { ScreenTransition } from './src/motion';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { startWebAnalytics } from './src/analytics';
import Art from './src/Art';
import Splash from './src/Splash';
import Announcement from './src/Announcement';
import News from './src/screens/News';
import Seerah from './src/screens/Seerah';
import { refreshNews, nextPopup, dismissPopup, subscribe as subscribeNews } from './src/news';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync().catch(() => {});
import Home from './src/screens/Home';
import Browse from './src/screens/Browse';
import Surah from './src/screens/Surah';
import Player from './src/screens/Player';
import Account from './src/screens/Account';
import Adhkar from './src/screens/Adhkar';
import AdhkarReader from './src/screens/AdhkarReader';
import AdhkarReminders from './src/screens/AdhkarReminders';
import { setupNotifications, loadReminders, saveReminders } from './src/reminders';

const SCREENS = { Seerah, News, Home, Browse, Surah, Player, Account, Adhkar, AdhkarReader, AdhkarReminders };
const TABS = [['Home', 'home', 'Home'], ['Browse', 'list', 'Browse'], ['Seerah', 'moon', 'Seerah'], ['Adhkar', 'beads', 'Adhkar'], ['Account', 'user', 'Profile']];

function Shell({ catalogVersion, splashDone }) {
  const p = usePlayer();
  const [stack, setStack] = useState([{ name: 'Home' }]);
  const [user, setUser] = useState(null);
  const top = stack[stack.length - 1];
  const nav = {
    canBack: stack.length > 1,
    push: (name, params) => setStack((s) => [...s, { name, params, kind: name === 'Player' ? 'modal' : 'page' }]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    tab: (name, params) => setStack([{ name, params, kind: 'tab' }]),
  };
  useEffect(() => {
    startWebAnalytics();
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      // Invite people to sign up when the app opens, unless they chose "Not now" in the last 7 days.
      if (!u) {
        const skipped = Number((await AsyncStorage.getItem('bta.signupSkip').catch(() => 0)) || 0);
        if (Date.now() - skipped > 7 * 864e5) setStack((s) => (s.length === 1 ? [...s, { name: 'Account', params: { reason: 'welcome' }, kind: 'modal' }] : s));
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      let handled = false;
      setStack((s) => { if (s.length > 1) { handled = true; return s.slice(0, -1); } return s; });
      return handled;
    });
    const stopN = setupNotifications((session) => setStack([{ name: 'Adhkar', kind: 'tab' }, { name: 'AdhkarReader', params: { session }, kind: 'page' }]));
    // Schedule the default reminders once, without prompting; permission is asked when the user opens Reminders.
    loadReminders().then((r) => saveReminders(r, false)).catch(() => {});
    return () => { data.subscription.unsubscribe(); sub.remove(); stopN(); };
  }, []);
  const [popup, setPopup] = useState(null);
  const [newsTick, setNewsTick] = useState(0);
  useEffect(() => subscribeNews(() => setNewsTick((t) => t + 1)), []);
  // Show one unseen announcement (or new lesson) as a popup, once the splash and any sign-up screen are out of the way.
  useEffect(() => {
    if (!splashDone || popup || top.name === 'Account') return;
    const t = setTimeout(() => setPopup(nextPopup()), 900);
    return () => clearTimeout(t);
  }, [splashDone, newsTick, top.name, popup]);
  const closePopup = () => { if (popup) dismissPopup(popup.id); setPopup(null); };
  const Screen = SCREENS[top.name];
  const isPlayer = top.name === 'Player';
  const showChrome = !isPlayer && !['Account', 'AdhkarReader', 'AdhkarReminders'].includes(top.name);
  const activeTab = stack[0].name === 'Seerah' ? 'Seerah' : stack[0].name === 'Adhkar' ? 'Adhkar' : top.name === 'Browse' ? (top.params?.tab === 'downloads' ? 'Downloads' : 'Browse') : stack[0].name === 'Browse' ? 'Browse' : top.name === 'Account' ? 'Account' : 'Home';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
      <StatusBar style={C.status} />
      <View style={{ flex: 1 }}>
        <ScreenTransition key={stack.length + top.name + JSON.stringify(top.params || {}) + ':' + catalogVersion} kind={top.kind || 'tab'} canBack={stack.length > 1} onBack={nav.back}>
          <Screen nav={nav} params={top.params || {}} user={user} />
        </ScreenTransition>
      </View>
      {showChrome && p.current && (
        <Pressable onPress={() => nav.push('Player')} style={st.mini} accessibilityRole="button" accessibilityLabel="Open player">
          <Art source={p.current.cover} surah={p.current.surah} size={40} />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontFamily: F.semi, fontSize: 13, color: C.text }}>{p.current.title}</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>{p.current.subtitle}</Text>
          </View>
          <Pressable onPress={p.toggle} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={p.status.playing ? 'Pause' : 'Play'}>
            {p.status.playing ? <PauseIcon color={C.text} /> : <PlayIcon color={C.text} />}
          </Pressable>
          <View style={[st.miniBar, { width: `${p.status.duration ? (p.status.currentTime / p.status.duration) * 100 : 0}%` }]} />
        </Pressable>
      )}
      {showChrome && (
        <View style={st.tabs}>
          {TABS.map(([key, icon, label]) => {
            const on = activeTab === key;
            return (
              <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: on }} style={st.tab}
                onPress={() => (key === 'Downloads' ? nav.tab('Browse', { tab: 'downloads' }) : key === 'Account' ? nav.push('Account') : nav.tab(key))}>
                <Icon name={icon} size={22} color={on ? C.gold : C.faint} />
                <Text style={{ fontFamily: F.medium, fontSize: 11, color: on ? C.gold : C.faint }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {popup && <Announcement item={popup} onClose={closePopup} onOpen={(i) => i.target?.surah && nav.push('Surah', { n: i.target.surah })} />}
    </SafeAreaView>
  );
}

export default function App() {
  const [loaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Fraunces_500Medium, Amiri_400Regular });
  const [splash, setSplash] = useState(true);
  const [catalogVersion, setCatalogVersion] = useState(0);
  // New lessons: check R2 for an updated catalogue on start and whenever the app comes back to the foreground.
  useEffect(() => {
    const bump = () => setCatalogVersion((v) => v + 1);
    refreshCatalog(bump).catch(() => {}).finally(refreshNews);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refreshCatalog(bump).catch(() => {}).finally(refreshNews));
    return () => sub.remove();
  }, []);
  const fontsReady = loaded || !!fontError;
  // Hand over from the native splash to the animated one as soon as it can draw.
  useEffect(() => { const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 60); return () => clearTimeout(t); }, []);
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {fontsReady && <PlayerProvider><Shell catalogVersion={catalogVersion} splashDone={!splash} /></PlayerProvider>}
        {splash && <Splash ready={fontsReady} onDone={() => setSplash(false)} />}
      </View>
    </SafeAreaProvider>
  );
}
const st = StyleSheet.create({
  mini: { marginHorizontal: 12, marginBottom: 8, height: 60, borderRadius: 16, backgroundColor: C.surface2, borderWidth: 1, borderColor: C.miniLine, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 10, paddingRight: 4, overflow: 'hidden' },
  miniBar: { position: 'absolute', left: 0, bottom: 0, height: 2, backgroundColor: C.gold },
  tabs: { height: 68, backgroundColor: C.tab, borderTopWidth: 1, borderTopColor: C.tabLine, flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
});
