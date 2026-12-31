"""Build the offline prototype from local files. Run python build.py after edits."""
import re
import json
import base64
from pathlib import Path
root = Path(__file__).resolve().parent
def read(name):
    return (root / name).read_text(encoding='utf-8')

# Use the original icons without deploying a separate asset directory.
ref=read('../01-需求单/参考资料/右豹客服-方案一-暖橙服务台.html')
leopard=re.search(r"leopard='(data:image/webp;base64,[^']+)'",ref).group(1)
art = ref[ref.index("let uniq=0;"):ref.index("function bot()")]
bot = ref[ref.index("function bot()"):ref.index("],'bot');}")+len("],'bot');}")]
assets="const LEOPARD = "+json.dumps(leopard)+";\n"+art+bot+"\n"
h5=base64.b64encode(read('h5.html').encode('utf8')).decode('ascii')
assets+="const H5_SOURCE=new TextDecoder().decode(Uint8Array.from(atob('"+h5+"'),c=>c.charCodeAt(0)));\n"
css=read("style.css")+"\n"+read("editor.css")
scripts="\n;\n".join([assets,read("data.js"),read("editor.js"),read("app.js")])
page="""<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#222937">
<title>FR-wenkf-009 · 页面装修 | 右豹在线客服</title>
<style>"""+css+"""</style></head>
<body><header id="tools"></header><div id="stage"></div>
<div id="layer"></div><div id="toast" role="status" aria-live="polite"></div>
<script>"""+scripts+"""</script></body></html>"""
for name in ["FR-wenkf-009-页面装修Demo.html","index.html"]:
    (root / name).write_text(page,encoding="utf8")
print("Built offline Demo,",len(page.encode('utf8')),"bytes")
