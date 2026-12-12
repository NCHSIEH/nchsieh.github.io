/* ==========================================================================
   全站設定 — 唯一需要你手動修改的檔案
   ========================================================================== */

/**
 * Firebase Web 設定。
 * 注意：apiKey 並非機密，Google 官方明確說明它可以公開在前端。
 * 真正的安全防線是 firestore.rules，不是這把金鑰。
 */
export const firebaseConfig = {
  apiKey:            "AIzaSyByzButphIQElqo4E_eZ9Y8yEzRHn4zjHY",
  authDomain:        "nchsieh-lms.firebaseapp.com",
  projectId:         "nchsieh-lms",
  storageBucket:     "nchsieh-lms.firebasestorage.app",
  messagingSenderId: "928315004665",
  appId:             "1:928315004665:web:f58b30b237f836d7c87428"
};

/**
 * 8 款配色主題（樣式在 assets/css/looks.css）。
 * sw 是切換器上的色票：主色／點綴色／底色。
 */
export const THEMES = [
  { id: 'theme-navy',     name: '墨藍鎏金', note: '經典學術，深墨藍配黃銅金',     sw: ['#1b3150', '#b08840', '#f7f4ed'] },
  { id: 'theme-celadon',  name: '青瓷珊瑚', note: '呼應健康科技，青瓷綠配珊瑚橘', sw: ['#0d5c57', '#d9805a', '#f0f6f4'] },
  { id: 'theme-sage',     name: '鼠尾草',   note: '灰綠配麥穗金，柔和自然',       sw: ['#3b5a48', '#ad8a4c', '#f4f4ee'] },
  { id: 'theme-ink',      name: '墨韻朱印', note: '黑白書卷配一抹朱紅',           sw: ['#1d1d1f', '#b0352a', '#f6f4ef'] },
  { id: 'theme-plum',     name: '暮紫香檳', note: '深紫灰配香檳金，優雅沉穩',     sw: ['#4a3a6a', '#c39a5c', '#f6f3f9'] },
  { id: 'theme-harbor',   name: '港灣晨光', note: '海港藍配晨光橘，明亮專業',     sw: ['#1c4e7a', '#e07b54', '#f1f5fa'] },
  { id: 'theme-sand',     name: '暖沙陶土', note: '陶土棕配湖水青，溫暖人文',     sw: ['#7b4529', '#3c7f81', '#faf5ee'] },
  { id: 'theme-midnight', name: '夜幕',     note: '深色模式，夜間閱讀不刺眼',     sw: ['#0d131d', '#8fb4e3', '#e0b26a'] }
];

export const DEFAULT_THEME = 'theme-navy';

/**
 * 6 款版型樣板。同一份 HTML，由 CSS 呈現六種版面（樣式在 assets/css/looks.css）。
 * thumb / bars 只用來畫切換器上的骨架縮圖。
 */
export const LAYOUTS = [
  { id: 'layout-classic', name: '學者經典', note: '深色橫幅配直式肖像，下接正式履歷表', thumb: 't-classic', bars: 5 },
  { id: 'layout-aside',   name: '側欄履歷', note: '左側固定個人名片，右側閱讀完整經歷', thumb: 't-aside',   bars: 5 },
  { id: 'layout-cards',   name: '現代卡片', note: '圓角漸層名片，經歷以雙欄卡片陳列',   thumb: 't-cards',   bars: 5 },
  { id: 'layout-folio',   name: '期刊編輯', note: '淺色紙面、超大襯線姓名與細線分隔',   thumb: 't-folio',   bars: 6 },
  { id: 'layout-chrono',  name: '職涯時間軸', note: '置中主視覺，經歷沿中軸依年份排列', thumb: 't-chrono',  bars: 5 },
  { id: 'layout-serene',  name: '素雅留白', note: '淺色置中、圓形肖像，單欄最好讀',     thumb: 't-serene',  bars: 5 }
];

/** 想更換全站預設版型，改這裡 */
export const DEFAULT_LAYOUT = 'layout-classic';

/**
 * 舊版型／配色的對照。後台存過的舊設定與訪客瀏覽器裡的快取，
 * 會自動換成風格最接近的新款，不會掉回預設或出現破版。
 */
export const LEGACY_LOOKS = {
  'theme-academy': 'theme-navy',    'theme-oxford': 'theme-ink',      'theme-clinic': 'theme-celadon',
  'theme-terracotta': 'theme-sand', 'theme-indigo': 'theme-plum',     'theme-night': 'theme-midnight',
  'theme-forest': 'theme-sage',     'theme-burgundy': 'theme-plum',   'theme-ocean': 'theme-harbor',
  'theme-graphite': 'theme-ink',    'theme-rose': 'theme-plum',
  'layout-table': 'layout-classic', 'layout-sidebar': 'layout-aside', 'layout-timeline': 'layout-chrono',
  'layout-cover': 'layout-classic', 'layout-minimal': 'layout-serene', 'layout-bento': 'layout-cards',
  'layout-editorial': 'layout-folio', 'layout-spotlight': 'layout-chrono', 'layout-journal': 'layout-aside',
  'layout-passport': 'layout-cards'
};

/**
 * 課程卡片「課程講義」清單一多時的呈現方式，後台「外觀」可切換、存在 Firestore，
 * 即時對全站生效。三種都會保留完整清單，差別只在怎麼避免把卡片撐得比別人高：
 *   scroll — 固定高度＋內部捲軸：份數再多，卡片高度都不變，清單在框內捲動。
 *   expand — 預設只顯示前 5 筆，其餘收在「顯示全部」按鈕後面，點了才展開。
 *   modal  — 卡片只放一個「查看課程講義」按鈕，完整清單另開彈窗瀏覽。
 */
export const MATERIALS_DISPLAY_MODES = [
  { id: 'scroll', name: '固定高度＋捲軸',   note: '份數再多，卡片高度都不變，清單在框內捲動' },
  { id: 'expand', name: '預設顯示前 5 筆',  note: '份數少直接看到，份數多才需要點「顯示全部」' },
  { id: 'modal',  name: '按鈕開彈窗',       note: '卡片維持最精簡，完整清單另開彈窗瀏覽' }
];

export const DEFAULT_MATERIALS_DISPLAY = 'scroll';

/**
 * 學術檔案連結。填入實際網址後才會顯示，留空會自動隱藏。
 */
export const SCHOLAR_LINKS = [
  { label: 'Google Scholar', url: '' },
  { label: 'ORCID',          url: '' },
  { label: 'ResearchGate',   url: '' },
  { label: 'Scopus',         url: '' }
];

/**
 * 個人照與 CV。把檔案放進對應資料夾後填上路徑即可顯示。
 *   照片 → assets/img/portrait.jpg
 *   CV   → assets/cv/NanChen-Hsieh-CV.pdf
 */
export const PROFILE_ASSETS = {
  portrait: '',   // 例：'assets/img/portrait.jpg'
  cv:       ''    // 例：'assets/cv/NanChen-Hsieh-CV.pdf'
};

/** 講義檔案在 repo 中的根目錄 */
export const MATERIALS_ROOT = 'assets/courses/';

/**
 * 講義上傳的目標 GitHub 儲存庫，格式為「帳號/儲存庫」。
 * 後台的「上傳設定」會以此為預設值，不必每次手動輸入。
 * 換 repo 時改這裡即可。
 */
export const GITHUB_REPO = 'NCHSIEH/nchsieh.github.io';

/**
 * 管理者 Email 名單。
 *
 * 這份名單只用來決定前端要不要顯示後台畫面，它「不是」安全防線。
 * 真正的防線是 firestore.rules 裡的同一份名單 —— 那份在 Google 伺服器上執行。
 *
 * 要新增或更換管理者，兩個地方都要改：
 *   1. 這裡
 *   2. firestore.rules 的 isAdmin() 函式
 * 兩邊不一致時，會出現「看得到後台但存不了檔」的狀況。
 */
export const ADMIN_EMAILS = [
  'nchsieh@gmail.com'
];

/**
 * EmailJS 設定，用於公告的「Email 提醒」功能。
 * 三個欄位都留空時，後台會停用寄送按鈕並提示尚未設定，不影響其他功能。
 *
 * 取得方式（免費）：
 *   1. 到 https://www.emailjs.com 註冊帳號、連接你的信箱（Gmail 等）→ 取得 Service ID
 *   2. 建立一個 Email Template（可用 to_email / to_name / subject / message 作為變數）→ 取得 Template ID
 *   3. Account → General → 取得 Public Key
 * 詳細步驟見 FIREBASE_SETUP.md。
 */
export const EMAILJS_SERVICE_ID  = 'service_v4querw';
export const EMAILJS_TEMPLATE_ID = 'template_h4fncrc';
export const EMAILJS_PUBLIC_KEY  = '2Ew--YwAwoDp8d2W4';

/**
 * 刪除學生時，一併刪除 Firebase Authentication 帳號用的 API 網址。
 * 留空＝維持原本行為（後台「刪除」只會刪 Firestore 紀錄，Auth 帳號需自行到 Console 刪除）。
 *
 * 這支 API 是獨立部署在 Vercel 的一支小 serverless function（見 admin-api/ 資料夾），
 * 因為瀏覽器端的 Firebase SDK 沒辦法刪除別人的帳號，必須透過保管在伺服器端的
 * Admin SDK 金鑰才能做到。設定方式見 FIREBASE_SETUP.md。
 *
 * 格式範例：'https://your-project.vercel.app/api/delete-student'
 */
export const DELETE_USER_API_URL = 'https://admin-api-liard-rho.vercel.app/api/delete-student';
