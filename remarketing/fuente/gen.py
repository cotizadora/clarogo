# Genera remarketing/index.html con los clientes cifrados.
# Uso: CLAVE='xxxx' python3 -I gen.py "Consulta de Ventas.xlsx"
# Nunca se guarda en el repositorio la planilla ni la clave: solo el resultado cifrado.
import openpyxl, re, json, os, sys, base64, datetime
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
AQUI=os.path.dirname(os.path.abspath(__file__))
wb=openpyxl.load_workbook(sys.argv[1],read_only=True,data_only=True)
rows=[r for r in wb['Consulta de ventas'].iter_rows(values_only=True) if any(c not in (None,'') for c in r)][1:]
S=lambda x: re.sub(r'\s+',' ',str(x)).strip() if x not in (None,'') else ''
U=lambda x: S(x).upper()
rut=lambda x: re.sub(r'[^0-9K]','',U(x))
def fecha(x): return x.strftime('%d-%m-%Y') if isinstance(x,datetime.datetime) and x.year>2020 else ''
OK={'FINALIZADA','ENTREGA EXITOSA'}
CURSO={'DELIVERY EN RUTA','RETIRA CLIENTE EN OFICINA','CON OE PENDIENTE DE PRODUCIR EN CDN','PEDIDO PREPARADO NO ENTREGADO A DELIVERY','SE REINGRESA NUEVA SOLICITUD','REALIZAR NUEVO INGRESO','ESCALADO','CONTRATO POR OTRO MEDIO',''}
def cat(e):
    if 'DEUDA' in e: return 'deuda'
    if 'BAJA' in e: return 'baja'
    if 'PAGO' in e: return 'pago'
    if 'RECHAZ' in e or 'CAP' in e: return 'porta'
    if any(k in e for k in ('RETIRO','DEVOLU','RANGO','NUEVO ENVIO')): return 'entrega'
    return 'desiste'
# Nombres de equipos por SKU, sacados del stock publicado (actual y todas sus versiones anteriores en git)
import subprocess, csv, io
REPO=os.path.join(AQUI,'..','..')
SKU={}
def _cargar_skus():
    try: hs=subprocess.check_output(['git','-C',REPO,'log','--format=%H','--','datos/stock.csv'],text=True).split()
    except Exception: hs=[]
    textos=[]
    for h in reversed(hs):
        try: textos.append(subprocess.check_output(['git','-C',REPO,'show',h+':datos/stock.csv']).decode('utf-8-sig'))
        except Exception: pass
    try: textos.append(open(os.path.join(REPO,'datos','stock.csv'),encoding='utf-8-sig').read())
    except Exception: pass
    for t in textos:
        for r in csv.DictReader(io.StringIO(t),delimiter=';'):
            if r.get('sku'): SKU[r['sku'].strip()]=(r['marca'].strip().title()+' '+r['modelo'].strip()).strip()
_cargar_skus()
def nombre_equipo(e):
    m=re.search(r'(?<!\d)(7\d{7})(?!\d)',e)
    if m and m.group(1) in SKU: return SKU[m.group(1)]+' (SKU '+m.group(1)+')'
    return e
def equipo(h):
    e=S(h[7]); con=U(h[18])
    if U(e) in ('SI','SÍ'): return 'Sí, modelo no registrado'
    if U(e)=='NO' or (not e and con=='NO'): return 'Sin equipo'
    if e: return nombre_equipo(e)
    return 'Sí, modelo no registrado' if con=='SI' else ''
def tel(x):
    d=re.sub(r'\D','',str(x or ''))
    if len(d)==11 and d.startswith('56'): d=d[2:]
    return '+56'+d if len(d)==9 else ''
fin={rut(r[4]) for r in rows if U(r[21]) in OK}
hist={}
for r in rows: hist.setdefault(rut(r[4]),[]).append(r)
clientes={}
for r in rows:
    e=U(r[21]); k=rut(r[4])
    if e in OK or e in CURSO or not k or k in fin or k in clientes: continue
    hs=sorted(hist[k],key=lambda h:h[0] if isinstance(h[0],datetime.datetime) else datetime.datetime.min); ult=hs[-1]
    ev=[]
    for h in hs:
        x={'f':fecha(h[0]),'tipo':S(h[2]),'plan':S(h[6]),'equipo':equipo(h),'estado':S(h[21]).capitalize(),'motivo':S(h[22]).capitalize(),'ffin':fecha(h[23]),'ej':S(h[1]).title(),'origen':S(h[17])}
        if x not in ev: ev.append(x)
    clientes[k]={'nombre':S(ult[3]).title(),'rut':S(ult[4]),'tel':next((tel(h[5]) for h in reversed(hs) if tel(h[5])),''),
      'correo':next((S(h[12]).lower() for h in reversed(hs) if '@' in S(h[12])),''),'dir':S(ult[10]),'comuna':S(ult[16]).title(),'region':S(ult[15]),
      'cat':cat(U(ult[21])),'equipo':next((x for x in (equipo(h) for h in reversed(hs)) if x and x!='Sin equipo' and 'no registrado' not in x),'') or next((x for x in (equipo(h) for h in reversed(hs)) if x),''),'ultima':fecha(ult[0]),'hist':ev}
lista=sorted(clientes.values(),key=lambda c:datetime.datetime.strptime(c['ultima'],'%d-%m-%Y') if c['ultima'] else datetime.datetime.min,reverse=True)
clave=os.environ['CLAVE']; sal=os.urandom(16); iv=os.urandom(12)
key=PBKDF2HMAC(hashes.SHA256(),32,sal,250000).derive(clave.encode())
ct=AESGCM(key).encrypt(iv,json.dumps({'gen':datetime.date.today().strftime('%d-%m-%Y'),'c':lista},ensure_ascii=False).encode(),None)
b=lambda x: base64.b64encode(x).decode()
t=open(os.path.join(AQUI,'plantilla.html'),encoding='utf-8').read().replace('__DATOS__',json.dumps({'s':b(sal),'i':b(iv),'d':b(ct)}))
open(os.path.join(AQUI,'..','index.html'),'w',encoding='utf-8').write(t)
print(len(lista),'clientes')
