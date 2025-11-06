/**
 * モバカルMCS Service Worker
 *
 * 電子カルテのタブタイトルから患者名を抽出し、
 * Medical Care Netで検索を行うChrome拡張機能
 */

// ツールバーアイコンがクリックされた時のイベントリスナー
chrome.action.onClicked.addListener(async (tab) => {
  try {
    // 特殊なページ（chrome://など）では実行できないためチェック
    if (!tab.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) {
      console.error('この種類のページでは拡張機能を実行できません:', tab.url);
      return;
    }

    // アクティブタブのタイトルを取得
    const title = await getTabTitle(tab.id);

    if (!title) {
      console.error('タブタイトルの取得に失敗しました');
      // タイトルが取得できない場合でも検索ページは開く（空の検索）
      openMedicalCareSearch('');
      return;
    }

    // タイトルから患者名を抽出
    const patientName = extractPatientName(title);

    console.log('タブタイトル:', title);
    console.log('抽出した患者名:', patientName);

    // Medical Care Netの検索ページを新規タブで開く
    openMedicalCareSearch(patientName);

  } catch (error) {
    console.error('処理中にエラーが発生しました:', error);
    // エラーが発生しても検索ページは開く（空の検索）
    openMedicalCareSearch('');
  }
});

/**
 * アクティブタブのタイトルを取得
 * @param {number} tabId - タブID
 * @returns {Promise<string>} タブタイトル
 */
async function getTabTitle(tabId) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: () => document.title || ''
    });

    return results[0]?.result || '';
  } catch (error) {
    console.error('タイトル取得エラー:', error);
    return '';
  }
}

/**
 * タイトルから患者名を抽出
 *
 * ルール:
 * 1. 全角/半角括弧 '(' '（' で分割し、左側を候補名とする
 * 2. 空白を正規化（全角→半角、連続→単一、trim）
 * 3. 結果が空なら、タイトル全体を使用（フォールバック）
 *
 * @param {string} title - タブタイトル
 * @returns {string} 抽出した患者名
 */
function extractPatientName(title) {
  if (!title) {
    return '';
  }

  let name = title;

  // 括弧で分割（全角・半角どちらも対応）
  // '(' または '（' で分割し、最初の部分を取得
  const bracketMatch = title.match(/^([^(（]+)[（(]/);
  if (bracketMatch) {
    name = bracketMatch[1];
  }

  // 空白の正規化
  name = normalizeSpaces(name);

  // 結果が空の場合は、元のタイトル全体を正規化して使用
  if (!name) {
    name = normalizeSpaces(title);
  }

  return name;
}

/**
 * 空白文字を正規化
 *
 * 処理内容:
 * - 全角スペースを半角スペースに変換
 * - 連続するスペースを単一のスペースに圧縮
 * - 前後のスペースを除去（trim）
 *
 * @param {string} str - 入力文字列
 * @returns {string} 正規化された文字列
 */
function normalizeSpaces(str) {
  if (!str) {
    return '';
  }

  return str
    .replace(/　/g, ' ')        // 全角スペース → 半角スペース
    .replace(/\s+/g, ' ')       // 連続スペース → 単一スペース
    .trim();                     // 前後のスペース除去
}

/**
 * Medical Care Netの検索ページを新規タブで開く
 *
 * @param {string} patientName - 検索する患者名
 */
function openMedicalCareSearch(patientName) {
  // URLクエリパラメータとしてエンコード
  const encodedName = encodeURIComponent(patientName);
  const searchUrl = `https://www.medical-care.net/home/search?sq=${encodedName}`;

  // 新規タブで開く
  chrome.tabs.create({
    url: searchUrl
  });

  console.log('Medical Care Net検索ページを開きました:', searchUrl);
}
