import React, { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, Pressable, Dimensions, Platform } from 'react-native';

const native = Platform.OS !== 'web';
export const SLOW = 520;
export const ease = Easing.bezier(0.22, 1, 0.36, 1); // soft ease-out

// Gentle fade + rise for blocks of content; `delay` lets lists stagger in.
export function FadeIn({ delay = 0, from = 14, style, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: SLOW + 120, delay, easing: ease, useNativeDriver: native }).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

// Pressable that softly shrinks while held.
export function PressScale({ style, containerStyle, children, scale = 0.97, ...rest }) {
  const v = useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(v, { toValue: x, speed: 14, bounciness: 4, useNativeDriver: native }).start();
  return (
    <Pressable {...rest} style={containerStyle} onPressIn={() => to(scale)} onPressOut={() => to(1)}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// Screen container: slides in on mount; swipe right (pages) or down (player) to go back.
export function ScreenTransition({ kind, onBack, canBack, children }) {
  const { width, height } = Dimensions.get('window');
  const modal = kind === 'modal';
  const enter = useRef(new Animated.Value(kind === 'tab' ? 0.4 : 0)).current;
  const drag = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: modal ? SLOW + 80 : SLOW, easing: ease, useNativeDriver: native }).start();
  }, []);
  const leave = () => {
    Animated.timing(drag, { toValue: modal ? height : width, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: native }).start(() => onBack());
  };
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => canBack && (modal
      ? g.dy > 12 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5
      : g.dx > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5 && g.x0 < 60),
    onPanResponderMove: (_e, g) => drag.setValue(Math.max(0, modal ? g.dy : g.dx)),
    onPanResponderRelease: (_e, g) => {
      const d = modal ? g.dy : g.dx, vel = modal ? g.vy : g.vx;
      if (d > (modal ? height : width) * 0.28 || vel > 0.8) leave();
      else Animated.spring(drag, { toValue: 0, bounciness: 6, useNativeDriver: native }).start();
    },
    onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: native }).start(),
  })).current;
  const offset = kind === 'tab' ? 0 : modal ? 80 : 60;
  const tr = enter.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] });
  const transform = modal ? [{ translateY: Animated.add(tr, drag) }] : [{ translateX: Animated.add(tr, drag) }];
  return (
    <Animated.View {...pan.panHandlers} style={{ flex: 1, opacity: enter, transform }}>
      {children}
    </Animated.View>
  );
}
