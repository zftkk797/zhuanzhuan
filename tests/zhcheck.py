# 簡體字混入檢查：找出遊戲文字裡不小心混進來的簡體字
#   python3 tests/zhcheck.py        （需要 pip install opencc-python-reimplemented）
# 做法：OpenCC 會把它轉成別的字的，就是候選；再排除台灣正體也通用的字（下面的 OK 清單）。
# 新出現、不在清單裡的字一律報出來，附上下文，由人判斷要改字，還是加進 OK 清單。
import os, re, sys, collections
from opencc import OpenCC
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# 台灣正體通用（或異體、人名地名、專有用法），不算簡體
OK = set('吃台群雇里托准床划游峰灶后秘征范占采斗熏于淀岳霉岩栗伙佣咸粽凶丑苧干皂唇疱膻辟厘吁余涂万党么几郁庄虬姹系只面松谷卷冬胡回向朴才克')
s2t = OpenCC('s2t')
files = [os.path.join('data', f) for f in sorted(os.listdir(os.path.join(ROOT, 'data'))) if f.endswith('.js')] + ['engine.js', 'scripts.js', 'talk.js', 'room.js', 'index.html']
hits = collections.defaultdict(list)
for f in files:
    p = os.path.join(ROOT, f)
    if not os.path.exists(p): continue
    for ln, line in enumerate(open(p, encoding='utf8'), 1):
        for m in re.finditer(r'[一-鿿]', line):
            c = m.group()
            if c in OK or s2t.convert(c) == c: continue
            i = m.start(); hits[c].append(f'{f}:{ln}  …{line[max(0, i - 8):i + 6].strip()}…')
for c, L in sorted(hits.items(), key=lambda x: -len(x[1])):
    print(f'「{c}」→「{s2t.convert(c)}」 {len(L)} 處'); [print('   ', x) for x in L[:5]]
if hits: print(f'簡體字檢查：{sum(map(len, hits.values()))} 處疑似簡體字'); sys.exit(1)
print('簡體字檢查全部通過')
