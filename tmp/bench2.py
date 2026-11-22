import json
import tiktoken

AT = chr(64)

def blk(k, s, b):
    return k + AT + s + ':\n' + b + '\n' + s

def pair(i):
    m = i % 10
    if m == 0:
        return ('execute#c%d:mkdir ./demo/' % i, {'tool':'execute','id':'c%d'%i,'parameters':{'command':'mkdir ./demo/'}})
    if m == 1:
        return ('read#r%d:./config.yaml' % i, {'tool':'read','id':'r%d'%i,'parameters':{'path':'./config.yaml'}})
    if m == 2:
        return ('write#w%d:./a.txt\n' % i + blk('text','Xk3p9m','hello world'), {'tool':'write','id':'w%d'%i,'parameters':{'path':'./a.txt','text':'hello world'}})
    if m == 3:
        return ('execute#e%d:go build -o app' % i, {'tool':'execute','id':'e%d'%i,'parameters':{'command':'go build -o app'}})
    if m == 4:
        return ('execute#e%d:npm run build\ncwd:./web\ntimeout:120s' % i, {'tool':'execute','id':'e%d'%i,'parameters':{'command':'npm run build','cwd':'./web','timeout':'120s'}})
    if m == 5:
        return ('fetch#f%d:https://api.example.com/data\nmethod:post\n' % i + blk('payload','Ab4n7q','{"name":"test","v":1}'), {'tool':'fetch','id':'f%d'%i,'parameters':{'url':'https://api.example.com/data','method':'post','payload':'{"name":"test","v":1}'}})
    if m == 6:
        return ('delete#d%d:./a.txt\n./b.txt\n./c.txt' % i, {'tool':'delete','id':'d%d'%i,'parameters':{'paths':['./a.txt','./b.txt','./c.txt']}})
    if m == 7:
        return ('find#f%d:./src\nname:*.go\ntext:TODO' % i, {'tool':'find','id':'f%d'%i,'parameters':{'root':'./src','name':'*.go','text':'TODO'}})
    if m == 8:
        return ('replace#p%d:./a.txt\n' % i + blk('raw','Cd5m2n','old') + '\n' + blk('new','Ef6n8r','new'), {'tool':'replace','id':'p%d'%i,'parameters':{'path':'./a.txt','raw':'old','new':'new'}})
    return ('ssh#s%d:\nhost:10.0.0.5\nuser:root\n' % i + blk('cmd','Gh7p3s','ls -la'), {'tool':'ssh','id':'s%d'%i,'parameters':{'host':'10.0.0.5','user':'root','cmd':'ls -la'}})

def build(n):
    a = []
    b = []
    for k in range(n):
        lep, obj = pair(k)
        a.append(lep)
        b.append(json.dumps(obj, ensure_ascii=False, separators=(',',':')))
    return '\n'.join(a), '\n'.join(b)

print('=== one round, 10 kinds ===')
for e in ('cl100k_base','o200k_base'):
    enc = tiktoken.get_encoding(e)
    sl = 0
    sj = 0
    for k in range(10):
        lep, obj = pair(k)
        j = json.dumps(obj, ensure_ascii=False, separators=(',',':'))
        sl += len(enc.encode(lep))
        sj += len(enc.encode(j))
    print('%s LEP=%d JSON=%d saved=%.1f%%' % (e, sl, sj, (sj-sl)/sj*100))

print()
print('=== scale ===')
for e in ('cl100k_base','o200k_base'):
    enc = tiktoken.get_encoding(e)
    print()
    print('### ' + e)
    print('%-8s %10s %10s %10s %8s' % ('N','LEP','JSON','saved','pct'))
    for n in (100,500,1000,2000,5000,10000):
        lt, jt = build(n)
        a = len(enc.encode(lt))
        b = len(enc.encode(jt))
        print('%-8d %10d %10d %10d %7.1f%%' % (n, a, b, b-a, (b-a)/b*100))

print()
print('=== response ===')
r1 = 'cmd:execute\nid:e1\ncode:20\ntext:success\ndata:build ok'
o = {'cmd':'execute','id':'e1','code':'20','text':'success','data':'build ok'}
r2 = json.dumps(o, ensure_ascii=False, separators=(',',':'))
for e in ('cl100k_base','o200k_base'):
    enc = tiktoken.get_encoding(e)
    a = len(enc.encode(r1))
    b = len(enc.encode(r2))
    print('%s LEP=%d JSON=%d saved=%.1f%%' % (e, a, b, (b-a)/b*100))