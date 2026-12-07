import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import type { StudyTopic } from '@/types/study';

type Resource = NonNullable<StudyTopic['resources']>[number];

/** The 11-character id from watch, youtu.be, shorts and embed links; undefined for anything else. */
export function youtubeId(url: string): string | undefined {
  return url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1];
}

// Loaded lazily: a dev build made before react-native-webview was added lacks the native module.
function loadWebView(): typeof import('react-native-webview').WebView | undefined {
  try {
    return require('react-native-webview').WebView;
  } catch {
    return undefined;
  }
}

function VideoPlayer({ id }: { id: string }) {
  const { radii } = useTheme().theme;
  const WebView = loadWebView();
  if (!WebView) return null;
  const html = `<html><body style="margin:0;background:#000"><iframe width="100%" height="100%" style="border:0" src="https://www.youtube.com/embed/${id}?playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></body></html>`;
  return (
    <View style={{ aspectRatio: 16 / 9, borderRadius: radii.lg, overflow: 'hidden', backgroundColor: '#000' }}>
      <WebView
        source={{ html, baseUrl: 'https://www.youtube.com' }}
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction
        javaScriptEnabled
        // shortcut: stays on the embed only; links inside the player are not followed
        onShouldStartLoadWithRequest={(r) => r.url.startsWith('https://www.youtube.com/embed/') || r.url === 'about:blank'}
      />
    </View>
  );
}

/** Videos play inline; other links open in an in-app browser sheet instead of leaving the app. */
export function ResourceList({ resources: all }: { resources: Resource[] }) {
  const { colors, spacing } = useTheme().theme;
  const [playing, setPlaying] = useState<string>();
  // Only English and Malayalam; resources with no language tag are kept.
  const resources = all.filter((r) => !r.language || /^(english|malayalam|en|ml)\b/i.test(r.language.trim()));
  if (!resources.length) return null;

  return (
    <Card style={{ gap: spacing.md }}>
      <Text variant="label" color={colors.mutedForeground}>
        Watch and read
      </Text>
      {resources.map((r) => {
        const id = r.kind === 'video' && loadWebView() ? youtubeId(r.url) : undefined;
        const open = id && playing === r.url;
        return (
          <View key={r.url} style={{ gap: spacing.sm }}>
            {open ? <VideoPlayer id={id} /> : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (id) setPlaying(open ? undefined : r.url);
                else void WebBrowser.openBrowserAsync(r.url);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs }}
            >
              <Ionicons
                name={id ? (open ? 'close-circle-outline' : 'play-circle') : r.kind === 'video' ? 'logo-youtube' : 'document-text-outline'}
                size={28}
                color={colors.primary}
              />
              <View style={{ flex: 1 }}>
                <Text variant="body">{r.title}</Text>
                <Text variant="small" color={colors.mutedForeground}>
                  {[r.channel, r.language].filter(Boolean).join(' · ') || (id ? 'Tap to watch here' : 'Opens in app')}
                </Text>
              </View>
            </Pressable>
          </View>
        );
      })}
    </Card>
  );
}
