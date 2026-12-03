import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

export const supabase = createClient(
  'https://hhshpkrbbhucmzcdsnhe.supabase.co',
  'sb_publishable_V9az3eupP07FApth0deJOA_WmI3gYi3',
  { auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: Platform.OS === 'web' } },
);
