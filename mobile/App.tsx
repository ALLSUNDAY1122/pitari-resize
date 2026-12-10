import { StatusBar } from 'expo-status-bar';
import * as Clipboard from 'expo-clipboard';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Asset as MediaAsset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardTypeOptions,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { useIAP } from 'expo-iap';

import { convertImage, ConvertedImage, createZip } from './src/imageProcessing';
import { compressVideo, ConvertedVideo } from './src/videoProcessing';
import {
  dimensionsForCustom,
  dimensionsForPreset,
  formatBytes,
  isValidCustomSize,
  OutputFormat,
  PRESETS,
  ResizeMode
} from './src/resize';
import { suggestedVideoTargetKB, targetLabel, VIDEO_TARGETS } from './src/videoTargets';
import { japaneseStorePrice } from './src/storePrice';

const COLORS = {
  accent: '#3454d1',
  accentSoft: '#edf1ff',
  background: '#f4f5f7',
  card: '#ffffff',
  text: '#182033',
  muted: '#6f7787',
  line: '#e2e5eb',
  danger: '#c5372a',
  success: '#2f7a4f'
};

const TARGETS = [500, 1000, 2000, 5000];
const PRO_PRODUCT_ID = 'jp.allsunday.pitariresize.pro.lifetime';

type MediaKind = 'image' | 'video';

type PickedMedia = {
  kind: MediaKind;
  uri: string;
  width: number;
  height: number;
  filename: string;
  bytes: number;
};

function ChoiceButton({
  active,
  label,
  detail,
  onPress
}: {
  active: boolean;
  label: string;
  detail?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        active && styles.choiceActive,
        pressed && styles.pressed
      ]}
    >
      <Text style={[styles.choiceLabel, active && styles.choiceLabelActive]}>{label}</Text>
      {detail ? <Text style={styles.choiceDetail}>{detail}</Text> : null}
    </Pressable>
  );
}

function NumberField({
  label,
  value,
  onChange,
  keyboardType = 'number-pad'
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  keyboardType?: KeyboardTypeOptions;
}) {
  return (
    <View style={styles.numberField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={keyboardType}
        maxLength={4}
        onChangeText={onChange}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

export default function App() {
  const [picked, setPicked] = useState<PickedMedia[]>([]);
  const [mode, setMode] = useState<ResizeMode>('use');
  const [presetId, setPresetId] = useState(PRESETS[0]?.id ?? 'market');
  const [targetKB, setTargetKB] = useState(500);
  const [customWidth, setCustomWidth] = useState('1200');
  const [customHeight, setCustomHeight] = useState('1200');
  const [keepRatio, setKeepRatio] = useState(true);
  const [format, setFormat] = useState<OutputFormat>('jpeg');
  const [results, setResults] = useState<Array<ConvertedImage | ConvertedVideo>>([]);
  const [status, setStatus] = useState('写真または動画を選択してください。');
  const [busy, setBusy] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [purchaseBusy, setPurchaseBusy] = useState(false);

  const {
    connected: storeConnected,
    products,
    availablePurchases,
    fetchProducts,
    getAvailablePurchases,
    requestPurchase,
    restorePurchases,
    finishTransaction,
    verifyPurchase
  } = useIAP({
    onPurchaseSuccess: async (purchase) => {
      if (purchase.productId !== PRO_PRODUCT_ID) return;
      try {
        if (Platform.OS === 'ios') {
          const verification = await verifyPurchase({ apple: { sku: PRO_PRODUCT_ID } });
          if (!('isValid' in verification) || !verification.isValid) {
            throw new Error('購入情報を検証できませんでした。');
          }
        }
        await finishTransaction({ purchase, isConsumable: false });
        setIsPro(true);
        setStatus('Proを有効にしました。すべての機能をご利用いただけます。');
        Alert.alert('購入完了', 'ぴたりサイズ Pro を有効にしました。');
      } catch (error) {
        setStatus(`購入の検証または確定に失敗しました。${error instanceof Error ? error.message : ''}`);
      } finally {
        setPurchaseBusy(false);
      }
    },
    onPurchaseError: (error) => {
      setPurchaseBusy(false);
      if (error.code !== 'user-cancelled') {
        Alert.alert('購入できませんでした', error.message);
      }
    },
    onError: (error) => setStatus(`ストアに接続できません。${error.message}`)
  });

  const proProduct = products.find((product) => product.id === PRO_PRODUCT_ID);
  const proPriceState = japaneseStorePrice(proProduct);

  useEffect(() => {
    if (!storeConnected) return;
    void fetchProducts({ skus: [PRO_PRODUCT_ID], type: 'in-app' });
    void getAvailablePurchases();
  }, [fetchProducts, getAvailablePurchases, storeConnected]);

  useEffect(() => {
    if (availablePurchases.some((purchase) => purchase.productId === PRO_PRODUCT_ID)) {
      setIsPro(true);
    }
  }, [availablePurchases]);

  const preset = useMemo(
    () => PRESETS.find((item) => item.id === presetId) ?? PRESETS[0],
    [presetId]
  );
  const selectedKind = picked[0]?.kind;
  const isVideoSelected = selectedKind === 'video';

  const reset = () => {
    setPicked([]);
    setResults([]);
    setMode('use');
    setPresetId(PRESETS[0]?.id ?? 'market');
    setTargetKB(500);
    setCustomWidth('1200');
    setCustomHeight('1200');
    setKeepRatio(true);
    setFormat('jpeg');
    setStatus('写真または動画を選択してください。');
  };

  const pickMedia = async (kind: MediaKind) => {
    if (kind === 'video' && !isPro) {
      Alert.alert('ぴたりサイズ Pro', '動画圧縮はPro限定機能です。購入するとすぐに使えます。');
      return;
    }
    try {
      const response = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
        allowsMultipleSelection: kind === 'image',
        mediaTypes: [kind === 'image' ? 'images' : 'videos'],
        orderedSelection: true,
        preferredAssetRepresentationMode:
          ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
        quality: 1,
        selectionLimit: kind === 'image' ? 30 : 1,
        shouldDownloadFromNetwork: true
      });
      if (response.canceled) return;
      const selected = response.assets.map((asset, index) => ({
        kind,
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        filename: asset.fileName ?? `${kind}_${index + 1}`,
        bytes: asset.fileSize ?? 0
      }));
      if (kind === 'image' && selected.length > 1 && !isPro) {
        Alert.alert('ぴたりサイズ Pro', '複数枚の一括変換はPro限定機能です。無料版では写真を1枚ずつ変換できます。');
        return;
      }
      setPicked(selected);
      setResults([]);
      setMode(kind === 'video' ? 'capacity' : 'use');
      setTargetKB(kind === 'video' ? suggestedVideoTargetKB(selected[0]?.bytes ?? 0) : 500);
      setStatus(
        kind === 'video'
          ? '動画を選択しました。元容量に合わせて圧縮容量を仮設定しました。必要なら変更してください。'
          : `${selected.length}枚を選択しました。仕上がりを選んでください。`
      );
    } catch (error) {
      setStatus(`ファイルを読み込めませんでした。${error instanceof Error ? error.message : ''}`);
    }
  };

  const convert = async () => {
    if (!picked.length) {
      setStatus('先に写真または動画を選択してください。');
      return;
    }
    const width = Number(customWidth);
    const height = Number(customHeight);
    const isVideo = picked[0]?.kind === 'video';
    if ((isVideo || picked.length > 1) && !isPro) {
      Alert.alert('ぴたりサイズ Pro', '動画圧縮と複数枚の一括変換はPro限定機能です。');
      return;
    }
    if (!isVideo && mode === 'custom' && !isValidCustomSize(width, height)) {
      setStatus('幅と高さは32〜8000で指定してください。');
      return;
    }
    if (!isVideo && !preset) {
      setStatus('用途プリセットを選択してください。');
      return;
    }

    setBusy(true);
    setResults([]);
    const completed: Array<ConvertedImage | ConvertedVideo> = [];
    try {
      for (let index = 0; index < picked.length; index += 1) {
        const item = picked[index];
        if (!item) continue;
        setStatus(`${item.kind === 'video' ? '動画を圧縮中' : '変換中'}…（${index + 1}/${picked.length}）`);
        if (item.kind === 'video') {
          const converted = await compressVideo(
            item.uri,
            item.filename,
            mode === 'capacity' ? targetKB * 1024 : undefined,
            (progress) => setStatus(`動画を圧縮中… ${Math.round(progress * 100)}%（完了まで画面を開いたままにしてください）`),
            item.bytes
          );
          completed.push(converted);
          continue;
        }
        const original = { width: item.width, height: item.height };
        const size =
          mode === 'use'
            ? dimensionsForPreset(original, preset!)
            : mode === 'custom'
              ? dimensionsForCustom(original, width, height, keepRatio)
              : original;
        const converted = await convertImage(
          item.uri,
          size,
          format,
          mode === 'capacity' ? targetKB * 1024 : undefined
        );
        completed.push({
          ...converted,
          filename: `${item.filename.replace(/\.[^.]+$/, '')}_pitari.${format === 'jpeg' ? 'jpg' : format}`
        });
      }
      setResults(completed);
      if (completed.length === 1) {
        setStatus(
          completed[0]?.kind === 'video'
            ? '動画圧縮が完了しました。動画を保存できます。'
            : '変換が完了しました。写真へ保存できます。'
        );
      } else {
        setStatus(`${completed.length}件の変換が完了しました。`);
      }
    } catch (error) {
      setStatus(`変換に失敗しました。${error instanceof Error ? error.message : ''}`);
    } finally {
      setBusy(false);
    }
  };

  const saveAll = async () => {
    if (!results.length) return;
    const permission = await requestPermissionsAsync(true, ['photo']);
    if (permission.status !== 'granted') {
      Alert.alert('保存できません', '写真アプリへの追加を許可してください。');
      return;
    }
    setBusy(true);
    try {
      for (const result of results) {
        await MediaAsset.create(result.uri);
      }
      setStatus(`${results.length}件を写真アプリへ保存しました。`);
    } catch (error) {
      setStatus(`保存に失敗しました。${error instanceof Error ? error.message : ''}`);
    } finally {
      setBusy(false);
    }
  };

  const shareResults = async () => {
    if (!results.length || !(await Sharing.isAvailableAsync())) return;
    try {
      if (results.length === 1 && results[0]) {
        await Sharing.shareAsync(results[0].uri);
      } else {
        const zipUri = await createZip(results);
        await Sharing.shareAsync(zipUri, {
          dialogTitle: 'リサイズ済み画像をまとめて共有',
          mimeType: 'application/zip',
          UTI: 'public.zip-archive'
        });
      }
    } catch (error) {
      setStatus(`共有に失敗しました。${error instanceof Error ? error.message : ''}`);
    }
  };

  const copyFirst = async () => {
    const first = results[0];
    if (!first || first.kind !== 'image') return;
    try {
      const base64 = await new File(first.uri).base64();
      await Clipboard.setImageAsync(base64);
      setStatus('変換後の画像をコピーしました。');
    } catch (error) {
      setStatus(`コピーに失敗しました。${error instanceof Error ? error.message : ''}`);
    }
  };

  const purchasePro = async () => {
    if (!storeConnected || !proProduct) {
      Alert.alert('準備中', 'ストアの商品情報を読み込んでいます。少し待ってからもう一度お試しください。');
      return;
    }
    if (!proPriceState.canPurchase) {
      Alert.alert('日本円価格を確認できません', proPriceState.explanation ?? 'ストアの国・地域を確認してください。');
      return;
    }
    setPurchaseBusy(true);
    try {
      await requestPurchase({
        request: {
          apple: { sku: PRO_PRODUCT_ID },
          google: { skus: [PRO_PRODUCT_ID] }
        },
        type: 'in-app'
      });
    } catch (error) {
      setPurchaseBusy(false);
      Alert.alert('購入できませんでした', error instanceof Error ? error.message : '時間をおいて再度お試しください。');
    }
  };

  const restorePro = async () => {
    if (!storeConnected) {
      Alert.alert('準備中', 'ストアに接続中です。少し待ってからもう一度お試しください。');
      return;
    }
    setPurchaseBusy(true);
    try {
      await restorePurchases();
      await getAvailablePurchases();
      setStatus('購入履歴を確認しました。');
    } catch (error) {
      Alert.alert('復元できませんでした', error instanceof Error ? error.message : '時間をおいて再度お試しください。');
    } finally {
      setPurchaseBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>🖼️</Text>
          </View>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>ぴたりサイズ</Text>
            <Text style={styles.subtitle}>画像・動画をかんたんサイズ調整</Text>
            <Text style={styles.badge}>端末内で処理</Text>
          </View>
          <Pressable onPress={reset} style={({ pressed }) => [styles.reset, pressed && styles.pressed]}>
            <Text style={styles.resetText}>↻ リセット</Text>
          </Pressable>
        </View>

        {isPro ? (
          <View style={styles.proActiveStrip}>
            <Text style={styles.proActiveText}>✓ Pro 利用中</Text>
          </View>
        ) : (
          <View style={[styles.card, styles.proCard]}>
            <View style={styles.proHeading}>
              <View style={styles.proIntro}>
                <Text style={styles.proTitle}>ぴたりサイズ Pro</Text>
                <Text style={styles.proDescription}>動画圧縮・複数枚の一括変換（買い切り）</Text>
              </View>
              {proPriceState.canPurchase ? (
                <Text style={styles.proPrice}>{proPriceState.label}</Text>
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={purchaseBusy}
              onPress={purchasePro}
              style={({ pressed }) => [styles.proButton, purchaseBusy && styles.disabled, pressed && styles.pressed]}
            >
              {purchaseBusy ? (
                <ActivityIndicator color="#1d2433" />
              ) : (
                <Text style={styles.proButtonText}>
                  {storeConnected && proProduct && proPriceState.canPurchase ? 'Proを購入する' : '購入条件を確認'}
                </Text>
              )}
            </Pressable>
            <Pressable accessibilityRole="button" disabled={purchaseBusy} onPress={restorePro} style={styles.restoreButton}>
              <Text style={styles.restoreText}>購入を復元</Text>
            </Pressable>
          </View>
        )}


        <View style={styles.legalLinks}>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('https://allsunday1122.github.io/legal/tokusho.html')}>
            <Text style={styles.legalLinkText}>特定商取引法に基づく表記</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('https://allsunday1122.github.io/pitari-resize/privacy.html')}>
            <Text style={styles.legalLinkText}>プライバシーポリシー</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/')}>
            <Text style={styles.legalLinkText}>利用規約（EULA）</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('mailto:morita.apps.support@gmail.com')}>
            <Text style={styles.legalLinkText}>問い合わせ</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.step}>1</Text> 写真・動画を選ぶ
          </Text>
          {picked[0]?.kind === 'image' ? (
            <View style={styles.preview}>
              <Image source={{ uri: picked[0].uri }} resizeMode="cover" style={styles.previewImage} />
            </View>
          ) : null}
          {isVideoSelected && picked[0] ? (
            <Text style={styles.mediaFileName} numberOfLines={1}>{picked[0].filename}</Text>
          ) : null}
          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: selectedKind === 'image' }}
              onPress={() => pickMedia('image')}
              style={({ pressed }) => [
                styles.secondaryButton,
                styles.pickButton,
                selectedKind === 'image' && styles.mediaPickButtonActive,
                pressed && styles.pressed
              ]}
            >
              <Text style={[styles.secondaryButtonText, selectedKind === 'image' && styles.mediaPickButtonTextActive]}>
                {selectedKind === 'image' ? '✓ 写真を選択済み' : '写真を選ぶ'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: selectedKind === 'video' }}
              onPress={() => pickMedia('video')}
              style={({ pressed }) => [
                styles.secondaryButton,
                styles.pickButton,
                selectedKind === 'video' && styles.mediaPickButtonActive,
                pressed && styles.pressed
              ]}
            >
              <Text style={[styles.secondaryButtonText, selectedKind === 'video' && styles.mediaPickButtonTextActive]}>
                {selectedKind === 'video' ? '✓ 動画を選択済み' : '動画を選ぶ'}
              </Text>
            </Pressable>
          </View>
          {picked.length > 0 ? (
            <View style={styles.metaRow}>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>元サイズ</Text>
                <Text style={styles.metaValue}>
                  {picked.length === 1 && picked[0] ? `${picked[0].width} × ${picked[0].height}` : `${picked.length}枚選択中`}
                </Text>
              </View>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>元容量</Text>
                <Text style={styles.metaValue}>
                  {formatBytes(picked.reduce((sum, item) => sum + item.bytes, 0))}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.step}>2</Text> 仕上がりを選ぶ
          </Text>
          {!isVideoSelected ? <View style={styles.segment}>
            {(
              [
                ['use', '用途'],
                ['capacity', '容量'],
                ['custom', '自由指定']
              ] as const
            ).map(([value, label]) => (
              <Pressable
                key={value}
                onPress={() => setMode(value)}
                style={[styles.segmentItem, mode === value && styles.segmentItemActive]}
              >
                <Text style={[styles.segmentText, mode === value && styles.segmentTextActive]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View> : null}

          {!isVideoSelected && mode === 'use' ? (
            <View style={styles.grid}>
              {PRESETS.map((item) => (
                <ChoiceButton
                  active={presetId === item.id}
                  detail={item.detail}
                  key={item.id}
                  label={item.label}
                  onPress={() => setPresetId(item.id)}
                />
              ))}
            </View>
          ) : null}

          {mode === 'capacity' ? (
            <View style={styles.grid}>
              {(isVideoSelected ? VIDEO_TARGETS : TARGETS).map((value) => (
                <ChoiceButton
                  active={targetKB === value}
                  key={value}
                  label={targetLabel(value)}
                  onPress={() => setTargetKB(value)}
                />
              ))}
            </View>
          ) : null}

          {!isVideoSelected && mode === 'custom' ? (
            <>
              <View style={styles.customRow}>
                <NumberField label="幅" onChange={setCustomWidth} value={customWidth} />
                <Text style={styles.times}>×</Text>
                <NumberField label="高さ" onChange={setCustomHeight} value={customHeight} />
              </View>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: keepRatio }}
                onPress={() => setKeepRatio((value) => !value)}
                style={styles.checkRow}
              >
                <Text style={styles.check}>{keepRatio ? '☑' : '☐'}</Text>
                <Text style={styles.checkLabel}>縦横比を保つ</Text>
              </Pressable>
            </>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            <Text style={styles.step}>3</Text> 変換して保存
          </Text>
          {isVideoSelected ? (
            <>
              <Text style={styles.fieldLabel}>形式</Text>
              <Text style={styles.videoFormat}>MP4</Text>
            </>
          ) : <>
          <Text style={styles.fieldLabel}>形式</Text>
          <View style={styles.formatRow}>
            {(['jpeg', 'png', 'webp'] as const).map((value) => (
              <ChoiceButton
                active={format === value}
                key={value}
                label={value.toUpperCase()}
                onPress={() => setFormat(value)}
              />
            ))}
          </View>
          </>}
          {isVideoSelected ? (
            <Text style={styles.notice}>圧縮中はアプリを開いたままにしてください。</Text>
          ) : format === 'png' && mode === 'capacity' ? (
            <Text style={styles.notice}>PNGは指定容量を超える場合があります。</Text>
          ) : null}
          <Pressable
            disabled={busy}
            onPress={convert}
            style={({ pressed }) => [
              styles.primaryButton,
              busy && styles.disabled,
              pressed && styles.pressed
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {isVideoSelected
                  ? '動画を圧縮する'
                  : picked.length > 1 ? `${picked.length}枚を一括変換する` : '変換する'}
              </Text>
            )}
          </Pressable>
          {status !== '写真または動画を選択してください。' &&
            !status.startsWith('動画を選択しました。') &&
            !/^\d+枚を選択しました。/.test(status) ? (
            <Text
              style={[
                styles.status,
                status.includes('失敗') || status.includes('指定してください')
                  ? styles.statusError
                  : styles.statusSuccess
              ]}
            >
              {status}
            </Text>
          ) : null}

          {results.length ? (
            <>
              <View style={styles.resultGrid}>
                {results.map((result, index) => (
                  <View key={`${result.uri}-${index}`} style={styles.resultCard}>
                    {result.kind === 'image' ? (
                      <Image source={{ uri: result.uri }} style={styles.resultImage} />
                    ) : (
                      <View style={styles.videoResult}><Text style={styles.videoPreviewIcon}>🎬</Text></View>
                    )}
                    <Text style={styles.resultValue}>
                      {result.kind === 'video'
                        ? `${result.width} × ${result.height} ・ ${Math.round(result.duration)}秒`
                        : `${result.width} × ${result.height}`}
                    </Text>
                    <Text style={styles.resultMeta}>{formatBytes(result.bytes)}</Text>
                  </View>
                ))}
              </View>
              <Pressable onPress={saveAll} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>{isVideoSelected ? '動画を保存' : '写真へ保存'}</Text>
              </Pressable>
              <View style={styles.actionRow}>
                <Pressable onPress={shareResults} style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>共有</Text>
                </Pressable>
                {results.length === 1 && results[0]?.kind === 'image' ? (
                  <Pressable onPress={copyFirst} style={styles.secondaryButton}>
                    <Text style={styles.secondaryButtonText}>画像をコピー</Text>
                  </Pressable>
                ) : null}
              </View>
            </>
          ) : null}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 14, paddingBottom: 40, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 8 },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1d2433',
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoText: { fontSize: 21 },
  headerCopy: { flex: 1 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { color: COLORS.muted, fontSize: 12, marginTop: 1 },
  badge: {
    color: COLORS.muted,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 10,
    alignSelf: 'flex-start',
    fontSize: 9,
    marginTop: 5,
    paddingHorizontal: 7,
    paddingVertical: 2
  },
  reset: {
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: COLORS.card
  },
  resetText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    gap: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2
  },
  proCard: { backgroundColor: '#1d2433', borderColor: '#1d2433' },
  proActiveStrip: {
    backgroundColor: '#e7f5ed',
    borderColor: '#b6e0c7',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14
  },
  proActiveText: { color: COLORS.success, fontSize: 13, fontWeight: '800' },
  proHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  proIntro: { flex: 1, minWidth: 0 },
  proTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  proDescription: { color: '#cfd7ec', fontSize: 11, lineHeight: 16, marginTop: 4 },
  proPrice: { color: '#fff', fontSize: 18, fontWeight: '800', flexShrink: 0 },
  proButton: {
    minHeight: 46,
    backgroundColor: '#ffffff',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  proButtonText: { color: '#1d2433', fontSize: 15, fontWeight: '800' },
  restoreButton: { alignItems: 'center', paddingVertical: 2 },
  restoreText: { color: '#cfd7ec', fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  legalLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 6, paddingHorizontal: 8 },
  legalLinkText: { color: COLORS.muted, fontSize: 11, fontWeight: '700', textDecorationLine: 'underline' },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  step: { color: COLORS.accent, fontSize: 18 },
  preview: {
    height: 190,
    borderRadius: 14,
    backgroundColor: '#f0f2f5',
    borderColor: COLORS.line,
    borderStyle: 'dashed',
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  previewImage: { width: '100%', height: '100%' },
  videoPreviewIcon: { fontSize: 34 },
  mediaFileName: { color: COLORS.muted, fontSize: 12, marginBottom: 2 },
  primaryButton: {
    minHeight: 48,
    backgroundColor: COLORS.accent,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  primaryButtonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  pickButton: { flex: 1 },
  mediaPickButtonActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  mediaPickButtonTextActive: { color: '#fff', fontWeight: '800' },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.88 },
  disabled: { opacity: 0.55 },
  metaRow: { flexDirection: 'row', gap: 10 },
  metaBox: { flex: 1, backgroundColor: '#f5f6f8', borderRadius: 12, padding: 11 },
  metaLabel: { color: COLORS.muted, fontSize: 10 },
  metaValue: { color: COLORS.text, fontSize: 14, fontWeight: '700', marginTop: 4 },
  segment: { flexDirection: 'row', backgroundColor: '#f2f3f6', padding: 3, borderRadius: 12 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 9 },
  segmentItemActive: {
    backgroundColor: COLORS.card,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1
  },
  segmentText: { color: COLORS.muted, fontSize: 13, fontWeight: '700' },
  segmentTextActive: { color: COLORS.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    minWidth: '30%',
    flexGrow: 1,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    paddingHorizontal: 11,
    paddingVertical: 10,
    alignItems: 'center'
  },
  choiceActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accentSoft },
  choiceLabel: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  choiceLabelActive: { color: COLORS.accent },
  choiceDetail: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  customRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  numberField: { flex: 1 },
  fieldLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '700', marginBottom: 5 },
  input: {
    color: COLORS.text,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 11,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16
  },
  times: { color: COLORS.muted, fontSize: 16, paddingBottom: 12 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  check: { color: COLORS.accent, fontSize: 18 },
  checkLabel: { color: COLORS.muted, fontSize: 12 },
  formatRow: { flexDirection: 'row', gap: 8 },
  videoFormat: {
    color: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
    borderWidth: 1,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 16,
    paddingVertical: 10,
    textAlign: 'center'
  },
  notice: { color: COLORS.muted, fontSize: 11, lineHeight: 17 },
  status: { borderRadius: 10, padding: 10, fontSize: 12, lineHeight: 17 },
  statusSuccess: { color: COLORS.success, backgroundColor: '#edf8f1' },
  statusError: { color: COLORS.danger, backgroundColor: '#fff0ee' },
  resultGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  resultCard: {
    width: '31%',
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 11,
    overflow: 'hidden',
    backgroundColor: COLORS.card
  },
  resultImage: { width: '100%', aspectRatio: 1, backgroundColor: '#f0f2f5' },
  videoResult: {
    width: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e9edfb'
  },
  resultValue: { color: COLORS.text, fontSize: 10, fontWeight: '700', padding: 6, paddingBottom: 1 },
  resultMeta: { color: COLORS.muted, fontSize: 9, paddingHorizontal: 6, paddingBottom: 6 },
  actionRow: { flexDirection: 'row', gap: 8 },
  secondaryButton: {
    flex: 1,
    minHeight: 44,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card
  },
  secondaryButtonText: { color: COLORS.text, fontSize: 13, fontWeight: '700' }
});

