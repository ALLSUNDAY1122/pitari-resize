export type StoreProductPrice = {
  currency?: string | null;
  price?: number | null;
  displayPrice?: string | null;
};

export type JapanesePriceState = {
  label: string;
  canPurchase: boolean;
  explanation?: string;
};

/**
 * Never convert a StoreKit USD price into yen: the user's Apple storefront,
 * not the device language, determines what is actually charged.
 */
export function japaneseStorePrice(product?: StoreProductPrice): JapanesePriceState {
  if (!product) return { label: '価格を取得中', canPurchase: false };

  const currency = product.currency?.trim().toUpperCase();
  const providedLabel = product.displayPrice?.trim();
  if (currency === 'JPY') {
    if (typeof product.price === 'number' && Number.isFinite(product.price) && product.price >= 0) {
      return {
        label: `¥${Math.round(product.price).toLocaleString('ja-JP')}`,
        canPurchase: true
      };
    }
    if (providedLabel && /[¥￥]/.test(providedLabel)) {
      return { label: providedLabel, canPurchase: true };
    }
  }

  // No fabricated Japanese price or silent USD -> JPY conversion.
  return {
    label: '日本円価格を取得できません',
    canPurchase: false,
    explanation: currency && currency !== 'JPY'
      ? `ストア通貨は${currency}です。Apple IDの「メディアと購入」の国・地域と、TestFlightのSandboxアカウントの国を確認してください。`
      : 'Appleのストアから日本円価格を取得できませんでした。通信状態とストア設定をご確認ください。'
  };
}
