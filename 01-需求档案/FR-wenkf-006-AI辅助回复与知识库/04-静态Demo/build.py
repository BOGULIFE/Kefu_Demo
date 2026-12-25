import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from io import BytesIO
from base64 import b64encode
p=Path(__file__).resolve().parent
def read(name):
    return (p/name).read_text(encoding='utf-8')
buf=BytesIO()
with ZipFile(buf,'w',ZIP_DEFLATED) as f:
    f.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
    for file,kind,target in [('_rels/.rels','officeDocument','xl/workbook.xml'),('xl/_rels/workbook.xml.rels','worksheet','worksheets/sheet1.xml')]:
        f.writestr(file,f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/{kind}" Target="{target}"/></Relationships>')
    f.writestr('xl/workbook.xml','<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="问答" sheetId="1" r:id="rId1"/></sheets></workbook>')
    f.writestr('xl/worksheets/sheet1.xml','<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="38" customWidth="1"/><col min="2" max="2" width="76" customWidth="1"/></cols><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>问题</t></is></c><c r="B1" t="inlineStr"><is><t>答案</t></is></c></row></sheetData></worksheet>')
data=b64encode(buf.getvalue()).decode()
template="window.downloadTemplate=function(){const a=document.createElement('a');a.href='data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,"+data+"';a.download='AI知识库问答模板.xlsx';a.click()};"
sample_names = ['日常接待规范.pdf', '账户常见问题.docx', '开票指引.pdf', '待修正资料.pdf', '项目收益标准.xlsx', '工单跟进说明.txt', '服务时间说明.txt']
samples = {name: b64encode((p/'样例文档'/name).read_bytes()).decode('ascii') for name in sample_names}
samples["项目结算标准.xlsx"] = samples["项目收益标准.xlsx"]
template += 'window.kbDownloads=' + json.dumps(samples, ensure_ascii=False) + ';'
js=template+'\n;'+read('guide.js')+'\n;'+read('kb.js')+'\n;'+read('chat.js')
html=read('layout.html').replace('/*STYLE*/',read('chat.css')+'\n'+read('kb.css')).replace('/*SCRIPT*/',js)
file=p/'FR-wenkf-006-AI辅助回复与知识库Demo.html'
file.write_text(html,encoding='utf-8')
print(file.name,file.stat().st_size)
