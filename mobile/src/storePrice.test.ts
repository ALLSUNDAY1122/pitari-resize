import assert from 'node:assert/strict';
import test from 'node:test';
import { japaneseStorePrice } from './storePrice';

test('JPY amount is rendered in yen with no decimals', () => {
  assert.deepEqual(japaneseStorePrice({ currency: 'JPY', price: 800, displayPrice: '¥800' }), {
    label: '¥800',
    canPurchase: true
  });
  assert.equal(japaneseStorePrice({ currency: 'JPY', price: 1800 }).label, '¥1,800');
});

test('a USD StoreKit response is never misrepresented as yen', () => {
  const result = japaneseStorePrice({ currency: 'USD', price: 5.99, displayPrice: '$5.99' });
  assert.equal(result.canPurchase, false);
  assert.equal(result.label, '日本円価格を取得できません');
  assert.match(result.explanation ?? '', /USD/);
});

test('missing StoreKit price cannot start purchase', () => {
  assert.equal(japaneseStorePrice().canPurchase, false);
  assert.equal(japaneseStorePrice({ currency: 'JPY' }).canPurchase, false);
});

test('JPY formatted price can be used if numeric price is absent', () => {
  assert.equal(japaneseStorePrice({ currency: 'JPY', displayPrice: '￥800' }).label, '￥800');
  assert.equal(japaneseStorePrice({ currency: 'JPY', displayPrice: '￥800' }).canPurchase, true);
});
