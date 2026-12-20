import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useAppState } from '../context/AppStateContext';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';
import { InventoryItem, SpeciesCategory } from '../types';

const FALLBACK_COORDS = {
  latitude: 19.0207,
  longitude: 73.0174,
};

const CATEGORY_PIN_COLORS: Record<SpeciesCategory, string> = {
  Plant: '#2E7D32',
  Insect: '#F5BB00',
  Bird: '#0284C7',
  Animal: '#8D5B4C',
};

interface MapMarkerPayload {
  id: string;
  commonName: string;
  binomialName: string;
  category: SpeciesCategory;
  confidence: number;
  lat: number;
  lng: number;
  color: string;
}

interface SpecimenMapModalProps {
  visible: boolean;
  onClose: () => void;
}

interface WebViewInstance {
  injectJavaScript: (script: string) => void;
}

interface TypedWebViewProps {
  ref?: React.Ref<WebViewInstance>;
  originWhitelist?: string[];
  source: { html: string };
  javaScriptEnabled?: boolean;
  domStorageEnabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onLoadEnd?: () => void;
}

const TypedWebView =
  WebView as unknown as React.ComponentType<TypedWebViewProps>;

function buildLeafletHtml(
  initialLat: number,
  initialLng: number,
  markers: MapMarkerPayload[],
  hasGps: boolean
): string {
  const safeMarkersJson = JSON.stringify(markers).replace(/</g, '\\u003c');
  const userLabel = hasGps ? 'Your Live Location' : 'Default Area (Navi Mumbai)';

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <style>
      html, body, #map {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background: #EFF6E0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .leaflet-popup-content-wrapper {
        border-radius: 12px;
        border: 1.5px solid #AEC3B0;
        box-shadow: 0 6px 18px rgba(1, 22, 30, 0.16);
      }
      .bq-popup {
        min-width: 165px;
        padding: 2px 0;
      }
      .bq-title {
        font-size: 14px;
        font-weight: 700;
        color: #01161E;
        margin: 0 0 2px 0;
      }
      .bq-sci {
        font-size: 12px;
        font-style: italic;
        color: #204C5A;
        margin: 0 0 8px 0;
      }
      .bq-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .bq-cat {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        color: #FFFFFF;
      }
      .bq-match {
        font-size: 11px;
        font-weight: 700;
        color: #124559;
        background: #EFF6E0;
        border: 1px solid #AEC3B0;
        padding: 2px 7px;
        border-radius: 999px;
      }
      .bq-user-dot {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #124559;
        border: 3px solid #7CC6E8;
        box-shadow: 0 0 0 6px rgba(124, 198, 232, 0.35);
      }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
      (function () {
        function escapeHtml(str) {
          return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        }

        var map = L.map('map', { zoomControl: true }).setView([${initialLat}, ${initialLng}], 14);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        var userIcon = L.divIcon({
          className: '',
          html: '<div class="bq-user-dot"></div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        var userMarker = L.marker([${initialLat}, ${initialLng}], { icon: userIcon, zIndexOffset: 1000 })
          .addTo(map)
          .bindPopup('<div class="bq-popup"><p class="bq-title">${userLabel}</p></div>');

        var markers = ${safeMarkersJson};
        markers.forEach(function (m) {
          var pin = L.circleMarker([m.lat, m.lng], {
            radius: 9,
            fillColor: m.color,
            color: '#FFFFFF',
            weight: 2.5,
            opacity: 1,
            fillOpacity: 0.95
          }).addTo(map);

          var textColor = m.category === 'Insect' ? '#01161E' : '#FFFFFF';
          var popupHtml =
            '<div class="bq-popup">' +
              '<p class="bq-title">' + escapeHtml(m.commonName) + '</p>' +
              '<p class="bq-sci">' + escapeHtml(m.binomialName) + '</p>' +
              '<div class="bq-meta">' +
                '<span class="bq-cat" style="background:' + escapeHtml(m.color) + ';color:' + textColor + ';">' + escapeHtml(m.category) + '</span>' +
                '<span class="bq-match">' + escapeHtml(m.confidence) + '% Match</span>' +
              '</div>' +
            '</div>';

          pin.bindPopup(popupHtml);
        });

        window.centerOnUser = function (lat, lng, labelText) {
          userMarker.setLatLng([lat, lng]);
          if (labelText) {
            userMarker.setPopupContent('<div class="bq-popup"><p class="bq-title">' + escapeHtml(labelText) + '</p></div>');
          }
          map.setView([lat, lng], Math.max(map.getZoom(), 15), { animate: true });
        };

        window.addEventListener('message', function (event) {
          try {
            var data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
            if (data && data.type === 'CENTER_ON_USER' && typeof data.lat === 'number' && typeof data.lng === 'number') {
              window.centerOnUser(data.lat, data.lng, data.label);
            }
          } catch (e) {}
        });
      })();
    </script>
  </body>
</html>`;
}

export const SpecimenMapModal: React.FC<SpecimenMapModalProps> = ({
  visible,
  onClose,
}) => {
  const { inventory } = useAppState();
  const webViewRef = useRef<WebViewInstance | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [coords, setCoords] = useState(FALLBACK_COORDS);
  const [hasLiveGps, setHasLiveGps] = useState(false);
  const [locating, setLocating] = useState(false);

  const markers = useMemo<MapMarkerPayload[]>(() => {
    return inventory
      .filter(
        (item): item is InventoryItem & { location: NonNullable<InventoryItem['location']> } =>
          Boolean(
            item.location &&
              Number.isFinite(item.location.latitude) &&
              Number.isFinite(item.location.longitude)
          )
      )
      .map((item) => ({
        id: item.id,
        commonName: item.commonName,
        binomialName: item.binomialName,
        category: item.category,
        confidence: item.confidence,
        lat: item.location.latitude,
        lng: item.location.longitude,
        color: CATEGORY_PIN_COLORS[item.category],
      }));
  }, [inventory]);

  const sendCenterToMap = useCallback(
    (lat: number, lng: number, live: boolean) => {
      const label = live ? 'Your Live Location' : 'Default Area (Navi Mumbai)';
      if (Platform.OS === 'web') {
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'CENTER_ON_USER', lat, lng, label },
          '*'
        );
      } else {
        const js = `window.centerOnUser && window.centerOnUser(${lat}, ${lng}, ${JSON.stringify(
          label
        )}); true;`;
        webViewRef.current?.injectJavaScript(js);
      }
    },
    []
  );

  const resolveGpsAndCenter = useCallback(
    async (shouldCenter: boolean) => {
      setLocating(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setHasLiveGps(false);
          setCoords(FALLBACK_COORDS);
          if (shouldCenter) {
            sendCenterToMap(
              FALLBACK_COORDS.latitude,
              FALLBACK_COORDS.longitude,
              false
            );
          }
          return;
        }
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const next = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setCoords(next);
        setHasLiveGps(true);
        if (shouldCenter) {
          sendCenterToMap(next.latitude, next.longitude, true);
        }
      } catch {
        setHasLiveGps(false);
        setCoords(FALLBACK_COORDS);
        if (shouldCenter) {
          sendCenterToMap(
            FALLBACK_COORDS.latitude,
            FALLBACK_COORDS.longitude,
            false
          );
        }
      } finally {
        setLocating(false);
      }
    },
    [sendCenterToMap]
  );

  useEffect(() => {
    if (visible) {
      void resolveGpsAndCenter(true);
    }
  }, [visible, resolveGpsAndCenter]);

  const mapHtml = useMemo(
    () => buildLeafletHtml(coords.latitude, coords.longitude, markers, hasLiveGps),
    [markers, hasLiveGps, visible]
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Clean Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconBox}>
              <Ionicons name="map" size={18} color={colors.surface} />
            </View>
            <View>
              <Text style={typography.headlineMd}>Field Map</Text>
              <Text style={styles.headerSubtitle}>
                {markers.length}{' '}
                {markers.length === 1 ? 'specimen pinned' : 'specimens pinned'} •{' '}
                {hasLiveGps ? 'Live GPS' : 'Navi Mumbai (Default)'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close Field Map"
          >
            <Ionicons name="close" size={20} color={colors.ink} />
          </Pressable>
        </View>

        {/* Interactive Leaflet + OpenStreetMap View */}
        <View style={styles.mapContainer}>
          {Platform.OS === 'web' ? (
            React.createElement('iframe', {
              ref: iframeRef,
              srcDoc: mapHtml,
              title: 'BioQuest Field Map',
              style: {
                width: '100%',
                height: '100%',
                border: 'none',
              },
            })
          ) : (
            <TypedWebView
              ref={webViewRef}
              originWhitelist={['*']}
              source={{ html: mapHtml }}
              javaScriptEnabled
              domStorageEnabled
              style={styles.webView}
              onLoadEnd={() => {
                sendCenterToMap(coords.latitude, coords.longitude, hasLiveGps);
              }}
            />
          )}

          {/* Floating Center on Me Button */}
          <TouchableOpacity
            activeOpacity={0.86}
            style={styles.centerBtn}
            onPress={() => void resolveGpsAndCenter(true)}
            disabled={locating}
            accessibilityRole="button"
            accessibilityLabel="Center on Me"
          >
            {locating ? (
              <ActivityIndicator size="small" color={colors.surface} />
            ) : (
              <Ionicons name="locate" size={18} color={colors.surface} />
            )}
            <Text style={styles.centerBtnText}>Center on Me</Text>
          </TouchableOpacity>
        </View>

        {/* Category Color Legend */}
        <View style={styles.legendBar}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.userLegendDot]} />
            <Text style={styles.legendText}>You</Text>
          </View>
          {(['Plant', 'Insect', 'Bird', 'Animal'] as SpeciesCategory[]).map(
            (cat) => (
              <View key={cat} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: CATEGORY_PIN_COLORS[cat] },
                  ]}
                />
                <Text style={styles.legendText}>{cat}</Text>
              </View>
            )
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.outline,
    backgroundColor: colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  headerIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSubtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    color: colors.secondaryDeep,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: colors.surfaceDim,
  },
  webView: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  centerBtn: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.surfaceCard,
    ...shadows.floating,
  },
  centerBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    fontWeight: '600',
    color: colors.surface,
  },
  legendBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceCard,
    borderTopWidth: 1.5,
    borderTopColor: colors.outline,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.surfaceCard,
  },
  userLegendDot: {
    backgroundColor: colors.primary,
    borderColor: colors.scannerBlue,
  },
  legendText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
});
