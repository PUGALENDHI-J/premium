import json, collections, os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle, KeepTogether, PageBreak, Image, CondPageBreak
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
dejavu='/usr/share/fonts/truetype/dejavu'
if os.path.exists(os.path.join(dejavu,'DejaVuSans.ttf')):
    regular=os.path.join(dejavu,'DejaVuSans.ttf'); bold=os.path.join(dejavu,'DejaVuSans-Bold.ttf')
else:
    winfonts=os.path.join(os.environ.get('WINDIR',r'C:\Windows'),'Fonts')
    regular=os.path.join(winfonts,'arial.ttf'); bold=os.path.join(winfonts,'arialbd.ttf')
pdfmetrics.registerFont(TTFont('DV',regular))
pdfmetrics.registerFont(TTFont('DVB',bold))
pdfmetrics.registerFontFamily('DV',normal='DV',bold='DVB')
SITE='.'
P=json.load(open('./tools/products.json',encoding='utf8'))
CR=colors.HexColor('#B40023'); CREAM=colors.HexColor('#FCF0D6'); ROSE=colors.HexColor('#FBE6EA'); INK=colors.HexColor('#2a1a1d'); GREY=colors.HexColor('#6b5a5d')
CONTACT=dict(legal='Granada Labs Healthcare Private Limited',addr='#17, 2nd Floor, 7th Main Road, II Stage, Indiranagar, Bengaluru 560038',phone='+91 96867 06653',email='info@GranadaHealthLabs.com')
W,H=A4; M=14*mm
def st(name,**k):
    d=dict(fontName='DV',fontSize=8.6,leading=11.5,textColor=INK); d.update(k); return ParagraphStyle(name,**d)
cell=st('c'); cellb=st('cb',fontName='DVB'); small=st('s',fontSize=7.4,leading=10,textColor=GREY)
h1=st('h1',fontName='DVB',fontSize=22,leading=26,textColor=CR); h2=st('h2',fontName='DVB',fontSize=13,leading=16,textColor=colors.white)
money=lambda n:'₹'+format(n,',')
def footer(c,doc):
    c.saveState()
    c.setStrokeColor(CR); c.setLineWidth(1.2); c.line(M,16*mm,W-M,16*mm)
    c.setFont('DV',7.2); c.setFillColor(GREY)
    c.drawString(M,11.5*mm,f"{CONTACT['legal']}  ·  {CONTACT['phone']} (Call / WhatsApp)  ·  {CONTACT['email']}")
    c.drawString(M,8*mm,CONTACT['addr'])
    c.setFillColor(CR); c.setFont('DVB',7.8); c.drawRightString(W-M,11.5*mm,f"Page {doc.page}")
    c.restoreState()
def first(c,doc):
    c.saveState(); c.setFillColor(CR); c.rect(0,H-6*mm,W,6*mm,stroke=0,fill=1); c.restoreState(); footer(c,doc)
def later(c,doc):
    c.saveState(); c.setFillColor(CR); c.rect(0,H-3*mm,W,3*mm,stroke=0,fill=1); c.restoreState(); footer(c,doc)
doc=BaseDocTemplate(SITE+'/assets/Granada-Labs-Price-List.pdf',pagesize=A4,leftMargin=M,rightMargin=M,topMargin=14*mm,bottomMargin=22*mm,
    title='Granada Labs – Test & Health Package Price List',author='Granada Labs Healthcare Private Limited',subject='Diagnostic test and health package prices',keywords='Granada Labs, blood tests, health packages, price list, Bengaluru')
fr=Frame(M,22*mm,W-2*M,H-36*mm,id='f',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
doc.addPageTemplates([PageTemplate(id='first',frames=[fr],onPage=first,autoNextPageTemplate='later'),PageTemplate(id='later',frames=[fr],onPage=later)])
S=[]
logo=Image(SITE+'/assets/images/granada-logo.png',width=54*mm,height=54*mm*370/1540,hAlign='LEFT')
S+= [logo,Spacer(1,5*mm),Paragraph('Test &amp; Health Package Price List',h1),Spacer(1,2*mm),
 Paragraph('Know more. Worry less. Transparent offer prices for diagnostic tests and preventive health packages, with home sample collection and WhatsApp booking.',st('l',fontSize=9.5,leading=14,textColor=GREY)),Spacer(1,5*mm)]
ct=Table([[Paragraph('<b>Book / enquire</b>',st('x',fontName='DVB',textColor=CR,fontSize=9)),'',''],
 [Paragraph(f"<b>Call / WhatsApp</b><br/>{CONTACT['phone']}",cell),Paragraph(f"<b>Email</b><br/>{CONTACT['email']}",cell),Paragraph(f"<b>Address</b><br/>{CONTACT['addr']}",cell)]],colWidths=[55*mm,60*mm,None])
ct._argW[2]=W-2*M-115*mm
ct.setStyle(TableStyle([('SPAN',(0,0),(-1,0)),('BACKGROUND',(0,0),(-1,-1),CREAM),('BOX',(0,0),(-1,-1),.8,CR),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6),('VALIGN',(0,0),(-1,-1),'TOP')]))
S+=[ct,Spacer(1,4*mm),Paragraph('How to read this list: <b>Offer price</b> is the price you pay; the <b>original price</b> is shown struck through and is ₹500 higher. All prices are in Indian rupees (₹). Report times are typical and start from sample receipt at the laboratory. Prices are subject to revision — final price is confirmed when you book. This list is for information and is not medical advice; consult your doctor to choose tests.',small),Spacer(1,6*mm)]
def band(t):
    tb=Table([[Paragraph(t,h2)]],colWidths=[W-2*M]); tb.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),CR),('LEFTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)])); return tb
def head(): return [Paragraph('<b>Code</b>',st('hh',fontName='DVB',fontSize=7.6,textColor=CR)),Paragraph('<b>Test</b>',st('hh2',fontName='DVB',fontSize=7.6,textColor=CR)),Paragraph('<b>Report</b>',st('hh3',fontName='DVB',fontSize=7.6,textColor=CR)),Paragraph('<b>Original price</b>',st('hh4',fontName='DVB',fontSize=7.2,textColor=CR,alignment=2)),Paragraph('<b>Offer price</b>',st('hh5',fontName='DVB',fontSize=7.2,textColor=CR,alignment=2))]
num=st('n',alignment=2); numb=st('nb',alignment=2,fontName='DVB',textColor=CR)
def table(items):
    rows=[head()]
    for p in items:
        rep=(p.get('report') or '—').replace('Report: ','')
        rows.append([Paragraph(p['code'],st('cd',fontSize=7.4,textColor=GREY)),Paragraph(p['name'],cell),Paragraph(rep,st('rp',fontSize=7.6,leading=10)),Paragraph(f'<strike>{money(p["mrp"])}</strike>',num),Paragraph(money(p['price']),numb)])
    t=Table(rows,colWidths=[19*mm,None,30*mm,27*mm,23*mm],repeatRows=1)
    t._argW[1]=W-2*M-(19+30+27+23)*mm
    sty=[('LINEBELOW',(0,0),(-1,0),1,CR),('LINEBELOW',(0,1),(-1,-1),.25,colors.HexColor('#e6d3d6')),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('TOPPADDING',(0,0),(-1,-1),3.2),('BOTTOMPADDING',(0,0),(-1,-1),3.2),('LEFTPADDING',(0,0),(-1,-1),4),('RIGHTPADDING',(0,0),(-1,-1),4)]
    for i in range(2,len(rows),2): sty.append(('BACKGROUND',(0,i),(-1,i),colors.HexColor('#FEF8F9')))
    t.setStyle(TableStyle(sty)); return t
pk=[p for p in P if p['type']=='checkup']; feat=[p for p in pk if p.get('inc')]
S+=[band('Health Packages — what’s included'),Spacer(1,3*mm)]
for p in feat:
    inc=' &nbsp;•&nbsp; '.join(p['inc'])
    price=f"<b>{money(p['price'])}</b>"
    if p['mrp']>p['price']: price=f"<font size='8' color='#6b5a5d'><strike>{money(p['mrp'])}</strike></font> &nbsp;{price}"
    top=Table([[Paragraph(f"<b>{p['name']}</b> <font color='#6b5a5d' size='7'>({p['code']})</font>",st('pn',fontName='DVB',fontSize=10.5,leading=13,textColor=CR)),Paragraph(price,st('pp',fontName='DVB',fontSize=12,leading=14,alignment=2))],[Paragraph(f"{len(p['inc'])} tests included: {inc}",st('pi',fontSize=8,leading=11.5)),'']],colWidths=[None,40*mm])
    top._argW[0]=W-2*M-40*mm
    top.setStyle(TableStyle([('SPAN',(0,1),(1,1)),('BACKGROUND',(0,0),(-1,-1),ROSE),('BOX',(0,0),(-1,-1),.6,colors.HexColor('#F8CED5')),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),('VALIGN',(0,0),(-1,-1),'MIDDLE')]))
    S+=[KeepTogether([top]),Spacer(1,2.6*mm)]
S+=[Spacer(1,3*mm),CondPageBreak(50*mm),band('More Health Packages'),Spacer(1,2*mm),table([p for p in pk if not p.get('inc')]),Paragraph('Inclusions for these packages are confirmed when you book.',small),Spacer(1,5*mm)]
by=collections.OrderedDict()
for p in P:
    if p['type']!='checkup': by.setdefault(p['dept'],[]).append(p)
for d,items in by.items():
    S+=[CondPageBreak(45*mm),band(f"{d} <font size='8'>&nbsp;({len(items)} test{'s' if len(items)>1 else ''})</font>"),Spacer(1,1.5*mm),table(items),Spacer(1,5*mm)]
S+=[Spacer(1,3*mm),Paragraph(f"<b>To book:</b> call or WhatsApp {CONTACT['phone']} or email {CONTACT['email']}.",st('end',fontSize=9,leading=13,textColor=CR))]
doc.build(S)
print('pdf ok')
