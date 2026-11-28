import { getMetadata } from './aem.js';

/**
 * Page language from the `language` metadata (en by default). Every block's own words
 * come from here, so a market adds a language by adding one dictionary.
 */
export const lang = () => (getMetadata('language') || 'en').toLowerCase().slice(0, 2);
export const market = () => (lang() === 'ja' ? 'jp' : 'uk');

const JA = {
  'Book a test drive': '試乗を予約する',
  'Configure your car': 'お好みの仕様を選ぶ',
  'Cars in stock': '在庫車',
  'Book a service': '点検・整備の予約',
  'Work out your payments': 'お支払いのシミュレーション',
  'Value your car': 'お車の査定',
  Brochure: 'カタログ',
  'Find a dealership': '販売店を探す',
  Continue: '次へ',
  Explore: '詳しく見る',
  Car: '車種',
  Dealership: '販売店',
  'Your name': 'お名前',
  Name: 'お名前',
  Phone: '電話番号',
  Email: 'メールアドレス',
  'I agree to be contacted about this.': 'この件について販売店から連絡を受けることに同意します。',
  'Tick the box so the dealership can contact you.': '販売店からのご連絡に同意する場合は、チェックを入れてください。',
  'Thanks. The dealership will call you to confirm.': 'ありがとうございます。販売店より確認のお電話をいたします。',
  'Thanks. The dealership will call you within one working day.': 'ありがとうございます。1営業日以内に販売店よりお電話いたします。',
  'This form is not connected yet, so your details were not sent. Please call the dealership.': 'このフォームはまだ接続されていないため、送信されていません。販売店へお電話ください。',
  'That didn’t send. Try again in a moment.': '送信できませんでした。しばらくしてからもう一度お試しください。',
  'That didn’t send. Check your connection and try again.': '送信できませんでした。通信環境をご確認のうえ、もう一度お試しください。',
  'From offer': 'キャンペーン',
  'Choose a version': 'グレードを選ぶ',
  'Illustrative configurator and prices.': '仕様・価格は参考例です。',
  'Illustrative stock list.': '在庫は参考例です。',
  'Cash price': '車両価格',
  Deposit: '頭金',
  'APR (%)': '実質年率（%）',
  Term: 'お支払い回数',
  'Enter the APR from your quote to see a monthly figure.': 'お見積りの実質年率を入力すると、月々のお支払い額の目安が表示されます。',
  'An illustration only, not a quote or an offer of finance. Finance is subject to status; your dealership gives you the representative example.': 'あくまで目安であり、お見積りやローンのご提案ではありません。ローンのご利用には審査があります。詳しい条件は販売店にお問い合わせください。',
  'Brochures go here. They are placeholders in this prototype.': 'ここにカタログが入ります（試作のため仮表示）。',
  'Sort by distance from me': '現在地から近い順',
  'Location not available': '現在地を取得できません',
  'Value my car': '査定を申し込む',
  'Request a service': '点検を申し込む',
  'Request a test drive': '試乗を申し込む',
  'Request a call back': '折り返しの電話を依頼する',
  'Your car’s registration': 'お車のナンバー',
  Mileage: '走行距離（km）',
  'Offer ends in': 'キャンペーン終了まで',
  'This offer has ended.': 'このキャンペーンは終了しました。',
  'This offer has ended': 'このキャンペーンは終了しました',
  'Add an end date to the countdown': '終了日を設定してください',
  days: '日',
  hours: '時間',
  minutes: '分',
  seconds: '秒',
  'Visit or call': 'ご来店・お電話',
  Address: '住所',
  'Opening hours': '営業時間',
  'Get directions': '道順を見る',
  'More offers from this dealership': 'この販売店のその他のキャンペーン',
  'Any dealership': 'すべての販売店',
  'Show offers near': '表示する販売店',
  'Use my location': '現在地を使う',
  'No other offers right now.': '現在、ほかのキャンペーンはありません。',
  'Contact the dealership to hear about current offers.': '最新のキャンペーンは販売店にお問い合わせください。',
};

const DICTS = { ja: JA };

/** The word or sentence in the page's language; English is the key. */
export const t = (en) => DICTS[lang()]?.[en] ?? en;

/** Sentences with a value in them. */
export const tf = {
  offersOn: (car) => (lang() === 'ja' ? `お近くの販売店の${car}キャンペーン` : `Offers on the ${car} near you`),
  noOffersOn: (car) => (lang() === 'ja' ? `現在、${car}の販売店キャンペーンはありません。` : `No dealer offers on the ${car} right now.`),
  ends: (date) => (lang() === 'ja' ? `${date}まで` : `Ends ${date}`),
  call: (phone) => (lang() === 'ja' ? `${phone} に電話する` : `Call ${phone}`),
  callAbout: (phone) => (lang() === 'ja' ? `最新のキャンペーンは ${phone} までお電話ください。` : `Call ${phone} to hear about current offers.`),
  fromPrice: (p) => (lang() === 'ja' ? `${p}〜` : `from ${p}`),
  months: (m) => (lang() === 'ja' ? `${m}回` : `${m} months`),
  monthly: (p, m) => (lang() === 'ja' ? `${m}回払いで月々約${p}` : `About ${p} a month over ${m} months.`),
  brochure: (car) => (lang() === 'ja' ? `${car}のカタログが入ります（試作のため仮表示）。` : `The ${car} brochure goes here. It is a placeholder in this prototype.`),
  nearest: () => (lang() === 'ja' ? '最寄りの販売店' : 'Nearest dealer'),
  colours: () => (lang() === 'ja' ? ['ブリリアントホワイトパール', 'ダークメタルグレー', 'ステルスグレー'] : ['Pearl White', 'Gun Metallic', 'Ceramic Grey']),
  car: () => (lang() === 'ja' ? 'お車' : 'car'),
};
