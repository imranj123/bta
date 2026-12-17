import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, Platform } from 'react-native';
import { C, F } from './theme';
import { Icon } from './ui';

const native = Platform.OS !== 'web';

// Floating glass tab bar: icons only; a filled pill slides behind the active one,
// and the icon bounces when tapped.
function Tab({ icon, label, on, onPress, locked }) {
  const pop = useRef(new Animated.Value(1)).current;
  const press = () => {
    pop.setValue(0.78);
    Animated.spring(pop, { toValue: 1, friction: 3.2, tension: 220, useNativeDriver: native }).start();
    onPress();
  };
  const color = on ? C.pillIcon : (C.status === 'light' ? 'rgba(255,255,255,0.62)' : '#3A3A44');
  return (
    <Pressable onPress={press} style={st.tab} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label}>
      <Animated.View style={{ transform: [{ scale: pop }] }}><Icon name={icon} size={22} color={color} />{locked && <View style={st.lock}><Icon name="lock" size={9} color={C.onGold} width={2.4} /></View>}</Animated.View>
    </Pressable>
  );
}

export default function TabBar({ tabs, active, onPress, locked = [] }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, tabs.findIndex(([k]) => k === active));
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => { Animated.spring(x, { toValue: idx, friction: 7, tension: 80, useNativeDriver: native }).start(); }, [idx]);
  const slot = w / tabs.length;
  return (
    <View style={st.wrap}>
      <View style={st.bar} accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width - 12)}>
        {w > 0 && (
          <Animated.View pointerEvents="none" style={[st.glow, { width: slot - 4, transform: [{ translateX: Animated.multiply(x, slot) }] }]} />
        )}
        {tabs.map(([key, icon, label]) => <Tab key={key} icon={icon} label={locked.includes(key) ? `${label}, coming soon` : label} locked={locked.includes(key)} on={active === key} onPress={() => onPress(key)} />)}
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 14 },
  bar: { height: 64, borderRadius: 32, backgroundColor: C.tab, borderWidth: 1, borderColor: C.tabLine, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6,
    shadowColor: '#000', shadowOpacity: C.status === 'light' ? 0.45 : 0.15, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 12,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)' } : null) },
  glow: { position: 'absolute', left: 8, top: 6, bottom: 6, borderRadius: 26, backgroundColor: C.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  lock: { position: 'absolute', right: -7, top: -5, width: 15, height: 15, borderRadius: 8, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  tab: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center' },
});
