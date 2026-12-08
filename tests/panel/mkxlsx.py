# Gerçek Excel'e benzer (deflate + sharedStrings + sayısal hücre) test dosyası
import zipfile
rows=[["Barkod","Ürün Adı","Marka","Kategori","Koli Fiyatı","Koli içi adet","Stok","Gramaj","Puan","Aktif","KDV"],
      ["196100001278","","","","700,50","12","55","","15","",""],          # mevcut: fiyat+stok+puan
      ["199900000001","AZEM Test Şeker 5 KG","AZEM","Gıda > Şeker","1250","4","40","5 kg","","Evet","1"],  # yeni
      ["199900000002","Hatalı Ürün","X","","abc","","","","","",""],      # hata: fiyat
      ["","Barkodsuz","","","10","","","","","",""],                     # hata: barkod yok
      ["196100001278","tekrar","","","","","","","","",""]]              # hata: mükerrer
ss=[];idx={}
def si(v):
    if v not in idx: idx[v]=len(ss); ss.append(v)
    return idx[v]
def col(i): return chr(65+i)
sheet=['<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>']
for r,row in enumerate(rows):
    sheet.append(f'<row r="{r+1}">')
    for c,v in enumerate(row):
        if v=="": continue
        if r>0 and c==6 and v.isdigit(): sheet.append(f'<c r="{col(c)}{r+1}"><v>{v}</v></c>')
        else: sheet.append(f'<c r="{col(c)}{r+1}" t="s"><v>{si(v)}</v></c>')
    sheet.append('</row>')
sheet.append('</sheetData></worksheet>')
sst='<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="%d" uniqueCount="%d">%s</sst>'%(len(ss),len(ss),"".join(f'<si><t>{v.replace("&","&amp;").replace(">","&gt;")}</t></si>' for v in ss))
z=zipfile.ZipFile("/tmp/test-urunler.xlsx","w",zipfile.ZIP_DEFLATED)
z.writestr("[Content_Types].xml",'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>')
z.writestr("xl/workbook.xml",'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Liste" sheetId="1" r:id="rId7"/></sheets></workbook>')
z.writestr("xl/_rels/workbook.xml.rels",'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId7" Type="x" Target="worksheets/sayfa.xml"/></Relationships>')
z.writestr("xl/worksheets/sayfa.xml","".join(sheet)); z.writestr("xl/sharedStrings.xml",sst); z.close()
print("ok")
