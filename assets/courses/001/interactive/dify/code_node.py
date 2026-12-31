"""長照 3.0 Chatflow 節點 4 的程式（和手冊第 38–39 頁、附檔 Flash 版與 Groq 版 .yml 相同）。
輸入：llm_result_str ← LLM／text；income_status、has_foreign_caregiver ← 開始。
輸出 7 個：status、cms_level、monthly_budget、copay_rate、bag3_cap、needs_review、reason。
只供教學，等級由照管專員評估。
"""
import json, re
CAPS = {2: 10020, 3: 15460, 4: 18580, 5: 24100,
        6: 28070, 7: 32090, 8: 36180}   # 一般區每月額度（元）
COPAY = {'第1類': 0, '第2類': 5, '一般戶': 16}   # 自負額 %

def result(status, lv, cap, rate, why):
    return {'status': status, 'cms_level': lv, 'monthly_budget': cap,
            'copay_rate': rate, 'bag3_cap': 40000,
            'needs_review': status != 'ok', 'reason': why}

def main(llm_result_str, income_status, has_foreign_caregiver):
    fail = lambda why: result('無法判定', None, None, None, why)
    try:  # 防呆一：只取 { } 裡的 JSON，丟掉標記和其他文字
        s = re.search(r'\{.*\}', llm_result_str, re.S).group()
        lv = json.loads(s).get('cms_level')
    except Exception:
        return fail('JSON 解析失敗')
    # 防呆二：「6」「第 6 級」「CMS 6」都轉成整數 6
    if isinstance(lv, str):
        m = re.fullmatch(r'\s*(?:CMS\s*)?第?\s*([2-8])\s*級?\s*', lv)
        lv = int(m.group(1)) if m else None
    # 防呆三：等級、身分別、外籍看護，有一項不確定就停
    if type(lv) is not int or not 2 <= lv <= 8:
        return fail('等級不在 2–8')
    if income_status not in COPAY:
        return fail('身分別不在清單')
    if has_foreign_caregiver not in ('是', '否'):
        return fail('外籍看護要填「是」或「否」')
    cap, note = CAPS[lv], ''
    if has_foreign_caregiver == '是':   # 給付辦法第 10 條
        cap, note = cap * 30 // 100, '聘外籍看護，額度 × 30%'
    return result('ok', lv, cap, COPAY[income_status], note)
