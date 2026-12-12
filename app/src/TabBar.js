import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, Easing, StyleSheet, Platform } from 'react-native';
import { C, F } from './theme';
import { Icon } from './ui';

// Floating tab bar: the active tab grows into a gold pill with its name; icons bounce when tapped.
function Tab({ icon, label, on, onPress }) {
  const grow = useRef(new Animated.Value(on ? 1 : 0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(grow, { toValue: on ? 1 : 0, friction: 8, tension: 90, useNativeDriver: false }).start();
  }, [on]);
  const press = () => {
    pop.setValue(0.78);
    Animated.spring(pop, { toValue: 1, friction: 3.2, tension: 220, useNativeDriver: Platform.OS !== 'web' }).start();
    onPress();
  };
  const bg = grow.interpolate({ inputRange: [0, 1], outputRange: ['rgba(230,193,122,0)', C.gold] });
  const pad = grow.interpolate({ inputRange: [0, 1], outputRange: [12, 16] });
  const labelW = grow.interpolate({ inputRange: [0, 1], outputRange: [0, label.length * 7.6 + 8] });
  return (
    <Pressable onPress={press} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} hitSlop={6}>
      <Animated.View style={[st.tab, { backgroundColor: bg, paddingHorizontal: pad }]}>
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Icon name={icon} size={22} color={on ? C.onGold : C.faint} />
        </Animated.View>
        <Animated.View style={{ width: labelW, overflow: 'hidden', opacity: grow }}>
          <Text numberOfLines={1} style={{ fontFamily: F.semi, fontSize: 13, color: C.onGold, marginLeft: 8 }}>{label}</Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

export default function TabBar({ tabs, active, onPress }) {
  return (
    <View style={st.wrap}>
      <View style={st.bar} accessibilityRole="tablist">
        {tabs.map(([key, icon, label]) => <Tab key={key} icon={icon} label={label} on={active === key} onPress={() => onPress(key)} />)}
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 14 },
  bar: { height: 64, borderRadius: 22, backgroundColor: C.tab, borderWidth: 1, borderColor: C.tabLine, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8,
    shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  tab: { height: 48, borderRadius: 16, flexDirection: 'row', alignItems: 'center' },
});
