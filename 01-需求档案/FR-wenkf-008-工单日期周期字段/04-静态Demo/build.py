"""Build the self-contained offline prototype. Standard library only."""
from pathlib import Path
root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding='utf-8')

css = '\n'.join(read(f + '.css') for f in ('style', 'period', 'picker', 'export', 'demo'))
modules = '\n'.join(read(f + '.js') for f in ('period', 'picker', 'export', 'scenes'))
js = read('app.js').replace('/* DATE_MODULES */', modules)
page = '''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>FR-wenkf-008 · 日期-限定范围 | 右豹在线客服</title>
<style>''' + css + '''</style></head>
<body><div id="demo"></div><div id="app"></div><div id="overlay"></div>
<div id="toast" role="status" aria-live="polite"></div><script>''' + js + '''</script></body></html>'''
out = root / 'FR-wenkf-008-工单日期周期字段Demo.html'
out.write_text(page, encoding='utf-8')
print('Built', out.name, out.stat().st_size, 'bytes')
