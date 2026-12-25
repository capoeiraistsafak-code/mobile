#!/usr/bin/env python3
"""OTOMATİK İZİN MODU (Claude Code çalışma ayarı; Fizik Oyunları programıyla ilgisi yoktur)
   Kullanıcı "otomatik izne devam edebilirsin" yazınca açılır, "otomatik izin iptal" yazınca kapanır.
   Durum yalnız o oturuma aittir, depoya yazılmaz; yeni oturum KAPALI başlar.
   Açıkken proje içindeki okuma, yazma ve sıradan komutlar sorulmaz. Listede olmayan her şey eskisi gibi sorulur."""
import json, os, re, sys

DAL = 'ccr-16e70cc5-unwici'
veri = json.load(sys.stdin)
oturum = re.sub(r'[^\w-]', '', veri.get('session_id', '')) or 'yok'
DURUM = os.path.expanduser(f'~/.claude/otomatik_izin_{oturum}')
KOK = os.path.realpath(os.environ.get('CLAUDE_PROJECT_DIR') or veri.get('cwd') or '.')
GECICI = os.path.realpath('/tmp/claude-0')

def sade(s):
    s = s.replace('İ', 'i').replace('I', 'ı').lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^\w\s]', ' ', s)).strip()

def yaz(olay, **d):
    print(json.dumps({'hookSpecificOutput': dict(hookEventName=olay, **d)}, ensure_ascii=False))

def icinde(yol):
    y = os.path.realpath(yol)
    if y.startswith(os.path.join(KOK, '.claude') + os.sep) or y.startswith(os.path.join(KOK, '.git') + os.sep):
        return False                       # izin kurallarını ve git ayarını kendi kendine değiştiremez
    return any(y == k or y.startswith(k + os.sep) for k in (KOK, GECICI))

# Bu sözler geçen komut otomatik geçmez, kullanıcıya sorulur
SOR = re.compile(r'''\brm\s+(-\w*r|--recursive)|\bsudo\b|\bdd\b|\bmkfs|\bshred\b|-delete\b|rmtree|\bcurl\b|\bwget\b|\bssh\b|\bscp\b|\brsync\b|\bgh\b|\bnc\b
  |git\s+(-\S+\s+\S+\s+)?(reset|clean|rebase|checkout\s+(--|\.)|restore|filter|remote|config|branch\s+-D|stash\s+(drop|clear))|--force|\s-f\s+origin|--no-verify
  |\.claude|\.ssh|\.env\b|credential|token|secret|elevenlabs|permission|\beval\b|base64\s+-d|\bchmod\b|\bchown\b|\bcrontab\b|\bnpm\s+(publish|i|install)|\bpip3?\s+install''', re.I | re.X)

def komut_olur(k):
    if SOR.search(k):
        return False
    for m in re.finditer(r'git\b[^\n;&|]*\bpush\b([^\n;&|]*)', k):
        if m.group(1).split() not in (['-u', 'origin', DAL], ['origin', DAL], ['-q', 'origin', DAL], ['-q', '-u', 'origin', DAL]):
            return False
    return True

olay = veri.get('hook_event_name')
if olay == 'UserPromptSubmit':
    p = sade(veri.get('prompt', ''))
    if len(p) <= 120:                      # uzun ya da yapıştırılmış metnin içindeki söz modu değiştirmez
        if re.search(r'otomatik izi?n\w* (iptal|kapat|kapalı|kapansın|durdur)', p):
            if os.path.exists(DURUM): os.remove(DURUM)
        elif re.search(r'otomatik izi?n\w* (devam( edebilirsin| et)?|açık|aç|çalıştır)$', p):
            open(DURUM, 'w').write('acik')
    yaz(olay, additionalContext='OTOMATİK İZİN MODU: ' + ('AÇIK' if os.path.exists(DURUM) else 'KAPALI'))
elif olay == 'PreToolUse' and os.path.exists(DURUM):
    ad, g = veri.get('tool_name', ''), veri.get('tool_input') or {}
    if ad == 'Bash':
        ok = not g.get('dangerouslyDisableSandbox') and not g.get('_host') and komut_olur(g.get('command', ''))
    elif ad in ('Edit', 'Write', 'Read'):
        ok = not g.get('_host') and icinde(g.get('file_path', ''))
    else:
        ok = ad in ('SendUserFile', 'mcp__claude-code-remote__send_later') 
    if ok:
        yaz(olay, permissionDecision='allow', permissionDecisionReason='Otomatik izin modu açık')
