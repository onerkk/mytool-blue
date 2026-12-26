#!/usr/bin/env python3
"""Build the offline name dictionary from versioned Unicode Unihan archives.

Usage: python scripts/build-name-data.py --unihan14 /path/Unihan-14.0.0.zip
       --unihan17 /path/Unihan-17.0.0.zip
       --cns /path/Properties.zip --cnsmap /path/MapingTables.zip [--check]
The CNS archives are the open data of the national standard CNS 11643
(https://www.cns11643.gov.tw/opendata/). Taiwanese users write the forms of
that standard, and Unihan counts 艹 辶 阝 差一畫 (陳 10 instead of 11).
No network, heuristic stroke fallback, or simplified/traditional conversion.
"""
import argparse, hashlib, json, pathlib, re, unicodedata, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument('--unihan14', required=True)
p.add_argument('--unihan17', required=True)
p.add_argument('--cns', required=True)
p.add_argument('--cnsmap', required=True)
p.add_argument('--check', action='store_true')
a = p.parse_args()

def read(path, fields):
    out = {}
    with zipfile.ZipFile(path) as z:
        for filename in z.namelist():
            if not filename.endswith('.txt'): continue
            for line in z.read(filename).decode('utf-8').splitlines():
                if not line.startswith('U+'): continue
                cp, prop, value = line.split('\t', 2)
                if prop in fields: out.setdefault(chr(int(cp[2:], 16)), {})[prop] = value
    return out

# 名字和姓氏裡真的會有兩種念法的字，照國語的讀音列出（第一個是較常用的）；只列一個的，是字典有多種讀音、
# 但用在姓名時念法固定。其餘字只取國家標準的主要讀音，罕用的古音不當成歧義，
# 否則每個名字都會被說成常要跟人解釋。
NAME_POLYPHONES = {
 '樂':'ㄌㄜˋ ㄩㄝˋ','重':'ㄓㄨㄥˋ ㄔㄨㄥˊ','行':'ㄒㄧㄥˊ ㄏㄤˊ','長':'ㄔㄤˊ ㄓㄤˇ','朝':'ㄔㄠˊ ㄓㄠ','冠':'ㄍㄨㄢˋ ㄍㄨㄢ','予':'ㄩˇ ㄩˊ','柏':'ㄅㄛˊ ㄅㄞˇ',
 '茜':'ㄑㄧㄢˋ ㄒㄧ','菲':'ㄈㄟ ㄈㄟˇ','娜':'ㄋㄚˋ ㄋㄨㄛˊ','乾':'ㄑㄧㄢˊ ㄍㄢ','興':'ㄒㄧㄥ ㄒㄧㄥˋ','相':'ㄒㄧㄤ ㄒㄧㄤˋ','省':'ㄕㄥˇ ㄒㄧㄥˇ','應':'ㄧㄥ ㄧㄥˋ',
 '傳':'ㄔㄨㄢˊ ㄓㄨㄢˋ','宿':'ㄙㄨˋ ㄒㄧㄡˋ','參':'ㄘㄢ ㄕㄣ','藏':'ㄘㄤˊ ㄗㄤˋ','降':'ㄐㄧㄤˋ ㄒㄧㄤˊ','調':'ㄊㄧㄠˊ ㄉㄧㄠˋ','秘':'ㄇㄧˋ ㄅㄧˋ','為':'ㄨㄟˊ ㄨㄟˋ',
 '祭':'ㄐㄧˋ ㄓㄞˋ','召':'ㄓㄠˋ ㄕㄠˋ','單':'ㄕㄢˋ ㄉㄢ','解':'ㄒㄧㄝˋ ㄐㄧㄝˇ','任':'ㄖㄣˊ ㄖㄣˋ','翟':'ㄓㄞˊ ㄉㄧˊ','覃':'ㄊㄢˊ ㄑㄧㄣˊ','蓋':'ㄍㄜˇ ㄍㄞˋ','查':'ㄓㄚ ㄔㄚˊ',
 '仇':'ㄑㄧㄡˊ ㄔㄡˊ','區':'ㄡ ㄑㄩ','洗':'ㄒㄧㄢˇ ㄒㄧˇ','繆':'ㄇㄧㄠˋ ㄇㄡˊ','朴':'ㄆㄧㄠˊ ㄆㄨˊ','那':'ㄋㄚˋ ㄋㄚ',
 '曾':'ㄗㄥ','沈':'ㄕㄣˇ','費':'ㄈㄟˋ','賈':'ㄐㄧㄚˇ','華':'ㄏㄨㄚˊ','少':'ㄕㄠˋ','中':'ㄓㄨㄥ','正':'ㄓㄥˋ','和':'ㄏㄜˊ','觀':'ㄍㄨㄢ','燕':'ㄧㄢˋ','強':'ㄑㄧㄤˊ','好':'ㄏㄠˇ',
 '勝':'ㄕㄥˋ','盛':'ㄕㄥˋ','奇':'ㄑㄧˊ','蔓':'ㄇㄢˋ','荷':'ㄏㄜˊ','尉':'ㄨㄟˋ','旋':'ㄒㄩㄢˊ','令':'ㄌㄧㄥˋ','量':'ㄌㄧㄤˋ','教':'ㄐㄧㄠˋ','牟':'ㄇㄡˊ','車':'ㄔㄜ'}

def read_readings():
    """Taiwanese zhuyin per character; the principal one first."""
    han, raw, out = {}, {}, {}
    with zipfile.ZipFile(a.cns) as z:
        for line in z.read('CNS_pinyin_2.txt').decode('utf-8-sig').splitlines():
            cells = line.split('\t')
            if len(cells) > 1: han.setdefault(cells[0], unicodedata.normalize('NFC', cells[1].strip()))
        for line in z.read('CNS_phonetic.txt').decode('utf-8-sig').splitlines():
            code, sound = line.split('\t')[:2]
            raw.setdefault(code, [])
            if sound and sound not in raw[code]: raw[code].append(sound)
    with zipfile.ZipFile(a.cnsmap) as z:
        for info in z.infolist():
            if 'CNS2UNICODE' not in info.filename: continue
            for line in z.read(info).decode('utf-8-sig').splitlines():
                code, point = line.split()[:2]
                if raw.get(code): out.setdefault(chr(int(point, 16)), raw[code])
    return han, out

def bare(pinyin):
    d = unicodedata.normalize('NFD', pinyin or '')
    return ''.join(c for c in d if c not in '\u0304\u0301\u030c\u0300')

def principal(ch, sounds, unihan, han):
    # kMandarin gives the customary mainland reading; when it has two values the last is for Taiwan.
    want = unihan.split()[-1] if unihan.split() else ''
    same = [x for x in sounds if want and bare(han.get(x)) == bare(want)]
    if not same: return sounds[0]
    exact = [x for x in same if han.get(x) == unicodedata.normalize('NFC', want)]
    if ch in '微期濤涛帆':  # 兩岸聲調不同，台灣念第二聲
        second = [x for x in same if x.endswith('ˊ')]
        if second: return second[0]
    return (exact or same)[0]

def read_cns():
    strokes, out = {}, {}
    with zipfile.ZipFile(a.cns) as z:
        for line in z.read('CNS_stroke.txt').decode('utf-8-sig').splitlines():
            code, value = line.split('\t')[:2]
            strokes[code] = int(value)
    with zipfile.ZipFile(a.cnsmap) as z:
        for info in z.infolist():
            if 'CNS2UNICODE' not in info.filename: continue
            for line in z.read(info).decode('utf-8-sig').splitlines():
                code, point = line.split()[:2]
                if code in strokes: out.setdefault(chr(int(point, 16)), strokes[code])
    return out

cns = read_cns()
han, sounds = read_readings()
old = read(a.unihan14, {'kRSKangXi'})
new = read(a.unihan17, {'kRSUnicode', 'kTotalStrokes', 'kAlternateTotalStrokes', 'kMandarin', 'kDefinition', 'kXHC1983', 'kHanyuPinlu'})
ends = [6,29,60,94,117,146,166,175,186,194,200,204,208,210,211,213,214]
radicals = [unicodedata.normalize('NFKC', chr(0x2F00+i)) for i in range(214)]
def radical_strokes(n): return next(i+1 for i,e in enumerate(ends) if n <= e)
rows = {}
ambiguous = 0
corrected = 0
taiwan = 0
for ch in sorted(new.keys() | old.keys(), key=ord):
    props, earlier = new.get(ch, {}), old.get(ch, {})
    totals = set()
    for token in earlier.get('kRSKangXi','').split():
        m = re.fullmatch(r'(\d+)\.(-?\d+)',token)
        if m and 1 <= int(m[1]) <= 214:
            total = radical_strokes(int(m[1])) + int(m[2])
            if total > 0: totals.add(total)
    kangxi = next(iter(totals)) if len(totals)==1 else None
    if len(totals)>1: ambiguous += 1
    modern_values = [int(v) for v in props.get('kTotalStrokes','').split() if v.isdigit()]
    # Legacy two values are China, Taiwan; modern alternate IRG_T is explicit.
    modern = modern_values[-1] if modern_values else None
    for value, locations in re.findall(r'(\d+):([A-Z]+)',props.get('kAlternateTotalStrokes','')):
        if 'T' in locations: modern = int(value)
    tokens = props.get('kRSUnicode','').split()
    r = re.match(r'(\d+)', tokens[0]) if tokens else None
    radical = radicals[int(r[1])-1] if r and 1<=int(r[1])<=214 else ''
    alternatives = set()
    for entry in props.get('kXHC1983','').split():
        if ':' in entry: alternatives.update(entry.split(':',1)[1].split(','))
    alternatives.update(re.findall(r'([^\s()]+)\(\d+\)',props.get('kHanyuPinlu','')))
    alternatives.difference_update(props.get('kMandarin','').split())
    # Kangxi full forms never have fewer strokes than the modern form. A lower
    # radical+residual total is the dictionary's index position (e.g. 政 66.4
    # although 攴4+正5=9), so the modern total is the actual stroke count.
    if kangxi is not None and modern is not None and kangxi < modern:
        kangxi = modern; corrected += 1
    if ch in cns:
        if modern != cns[ch]: taiwan += 1
        modern = cns[ch]
    said, others = props.get('kMandarin',''), ' '.join(sorted(alternatives))
    if ch in NAME_POLYPHONES: said, others = NAME_POLYPHONES[ch].split()[0], ' '.join(NAME_POLYPHONES[ch].split()[1:])
    elif sounds.get(ch): said, others = principal(ch, sounds[ch], said, han), ''
    rows[ch] = [kangxi, modern, radical, said, props.get('kDefinition',''), earlier.get('kRSKangXi',''), others]

meta = {
    'version':'20261226-name2', 'characters':len(rows),
    'kangxiResolved':sum(r[0] is not None for r in rows.values()),
    'modernResolved':sum(r[1] is not None for r in rows.values()),
    'kangxiAmbiguous':ambiguous,
    'kangxiIndexResidualCorrected':corrected,
    'kangxiPolicy':'Unicode 14.0.0 kRSKangXi 的康熙部首原筆畫＋餘筆畫；多條分類僅在總數相同時採用。康熙全形不會少於現代筆畫，部首餘筆畫低於現代總筆畫者屬字典排序位置而非實際筆畫（如政攴4＋正5＝9），改取現代總筆畫，共'+str(corrected)+'字。未宣稱逐字核對康熙原書。',
    'modernPolicy':'國家標準 CNS 11643 全字庫的筆畫數（台灣標準字形，與教育部《重編國語辭典修訂本》一萬一千多字核對，相同者超過 99%）；全字庫沒有收的字才用 Unicode 17.0.0 kTotalStrokes。',
    'modernTaiwanDiffers':taiwan,
    'readingPolicy':'國語讀音取國家標準 CNS 11643 全字庫的注音；名字與姓氏裡常有兩種念法的字另列候選；全字庫沒有收的字才用 Unicode 漢語拼音。',
    'unknownPolicy':'無康熙資料、多候選總數不同或未知字不以現代筆畫猜算；允許使用者核對後覆核。',
    'sources':[
        {'url':'https://www.unicode.org/Public/14.0.0/ucd/Unihan.zip','sha256':hashlib.sha256(pathlib.Path(a.unihan14).read_bytes()).hexdigest()},
        {'url':'https://www.unicode.org/Public/17.0.0/ucd/Unihan.zip','sha256':hashlib.sha256(pathlib.Path(a.unihan17).read_bytes()).hexdigest()},
        {'url':'https://www.cns11643.gov.tw/opendata/Properties.zip','sha256':hashlib.sha256(pathlib.Path(a.cns).read_bytes()).hexdigest(),'note':'CNS_stroke.txt；政府資料開放授權條款'},
        {'url':'https://www.cns11643.gov.tw/opendata/MapingTables.zip','sha256':hashlib.sha256(pathlib.Path(a.cnsmap).read_bytes()).hexdigest()},
        {'url':'https://www.unicode.org/reports/tr38/','note':'kRSKangXi 已於15.1移除，因此本版使用可再現的14.0快照；現代筆畫不是康熙姓名筆畫。'}
    ], 'license':'Unicode License V3 (see data/name/UNICODE-LICENSE.txt); stroke counts from CNS 11643 under 政府資料開放授權條款第1版'
}
data = {'meta':meta,'fields':['kangxi','modern','radical','mandarin','definitionEnglish','kangxiRadicalResidual','dictionaryMandarinAlternates'],'characters':rows}
tables = json.loads((ROOT/'data/name/traditional-tables.json').read_text())
# Scores from the old shape-rule table are deliberately not exported.
for rules in tables['ZODIAC_NAME_DB'].values():
    for side in ('like','dislike'):
        for rule in rules[side]: rule.pop('score',None)
data['traditional'] = tables
data['numerology'] = json.loads((ROOT/'data/name/numerology-81.json').read_text())
data['numerology']['original'] = json.loads((ROOT/'data/name/numerology-original-1935.json').read_text())
body = '/* Generated by scripts/build-name-data.py; Unicode License V3. */\n(function(root){"use strict";root.JYNameData='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';if(typeof module==="object"&&module.exports)module.exports=root.JYNameData;})(globalThis);\n'
outputs = {'JS/name-data.js':body,'data/name/sources.json':json.dumps(meta,ensure_ascii=False,indent=2)+'\n'}
for file, text in outputs.items():
    dest = ROOT/file
    if a.check:
        if not dest.exists() or dest.read_text()!=text: raise SystemExit('Stale generated name data: '+file)
    else: dest.write_text(text)
print(json.dumps({k:meta[k] for k in ('characters','kangxiResolved','modernResolved','kangxiAmbiguous')},ensure_ascii=False))
