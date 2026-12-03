import re, json, glob, os, html
SITE='.'; URL='https://www.granadahealthlabs.com'
P=json.load(open('./tools/products.json',encoding='utf8'))
ntests=(sum(p['type']!='checkup' for p in P)//10)*10; npk=sum(p['type']=='checkup' for p in P)
PAGES={
 'index.html':('Granada Labs | Blood Tests, Health Checkups & Home Sample Collection in Bengaluru',f'Book {ntests}+ diagnostic tests and {npk} health packages at transparent offer prices. Home sample collection, fast reports and easy WhatsApp booking from Granada Labs, Indiranagar, Bengaluru.',True),
 'tests.html':(f'Lab Tests & Price List – {ntests}+ Blood Tests | Granada Labs',f'Search {ntests}+ blood, hormone, vitamin, thyroid, diabetes, serology and pathology tests with clear offer prices and report times. Download the full price list as a PDF.',True),
 'packages.html':('Health Checkup Packages – Full Body, Thyroid, Diabetes | Granada Labs',f'Compare {npk} preventive health checkup packages with every included test and offer price listed. Book on WhatsApp and download the complete price list as a PDF.',True),
 'categories.html':('Health Categories – Women, Men, Seniors, Heart, Diabetes, Thyroid | Granada Labs','Browse diagnostic tests and health packages by category: women’s, men’s, senior and children’s health, heart, diabetes, thyroid and nutrition.',True),
 'centres.html':('Collection Centres & Contact – Indiranagar, Bengaluru | Granada Labs','Find Granada Labs in Indiranagar, Bengaluru. Call or WhatsApp +91 96867 06653 for home sample collection and your nearest collection point.',True),
 'about.html':('About Granada Labs – Diagnostics You Can Trust','Granada Labs makes diagnostic information easier to understand with transparent prices, patient-focused service and responsible handling of health data.',True),
 'faq.html':('FAQs – Booking, Reports & Home Collection | Granada Labs','Answers about booking a test, home sample collection, report timings, rescheduling and fasting requirements at Granada Labs.',True),
 'blogs.html':('Health Insights – Preventive Health & Blood Tests Explained | Granada Labs','Plain-language health education: preventive screening, what a CBC measures, cholesterol, vitamin D and how to prepare for a blood test.',True),
 'doctors.html':('For Doctors – Partner with Granada Labs','Diagnostic support for clinicians and clinics: partnership enquiries with Granada Labs, Bengaluru.',True),
 'corporate.html':('Corporate Health Checkups & Employee Wellness | Granada Labs','Preventive health screening for teams. Send a corporate enquiry to Granada Labs for employee checkups and on-site collection.',True),
 'careers.html':('Careers at Granada Labs','Join Granada Labs. Send your application for laboratory, collection and operations roles.',True),
 'test-detail.html':('Diagnostic Test Details | Granada Labs','Test price, report time and preparation at Granada Labs, Bengaluru. Book on WhatsApp.',True),
 'package-detail.html':('Health Package Details | Granada Labs','Health package price and everything included, at Granada Labs, Bengaluru. Book on WhatsApp.',True),
 'cart.html':('Your Cart & WhatsApp Booking | Granada Labs','Review your tests and book on WhatsApp.',False),
 'account.html':('My Account | Granada Labs','Account access.',False),
 'admin.html':('Admin | Granada Labs','Admin.',False),
}
KEYWORDS={
 'index.html':'diagnostic lab Bengaluru, blood test Bengaluru, health checkup Bengaluru, home blood sample collection, pathology lab Indiranagar, full body checkup, preventive health screening, thyroid test, diabetes test, vitamin test, Granada Labs',
 'tests.html':'blood test prices Bengaluru, diagnostic tests list, CBC test, thyroid profile, lipid profile, diabetes blood test, vitamin D test, hormone test, pathology tests, lab test price list',
 'packages.html':'full body checkup Bengaluru, preventive health checkup, health screening packages, women health checkup, senior citizen health checkup, diabetes package, thyroid package, affordable health packages',
 'categories.html':'health tests by category, women health tests, men health tests, senior citizen tests, child health tests, heart health tests, diabetes screening, thyroid tests, nutrition tests',
 'centres.html':'diagnostic lab Indiranagar, blood test centre Bengaluru, home sample collection Bengaluru, pathology collection centre, lab near Indiranagar',
 'about.html':'Granada Labs, diagnostic laboratory Bengaluru, trusted diagnostic services, preventive healthcare, pathology testing, patient-focused diagnostics',
 'faq.html':'blood test booking, home sample collection FAQs, blood test fasting, diagnostic report time, lab test rescheduling, health checkup questions',
 'blogs.html':'preventive health tips, blood test guide, CBC test explained, cholesterol test, vitamin D test, blood test preparation, health screening information',
 'doctors.html':'diagnostic lab partnership Bengaluru, doctor laboratory services, clinical diagnostic support, pathology partner, diagnostic testing services',
 'corporate.html':'corporate health checkup Bengaluru, employee health screening, workplace wellness tests, annual employee medical checkup, on-site sample collection',
 'careers.html':'diagnostic laboratory careers, lab technician jobs, phlebotomist careers, healthcare operations jobs, Granada Labs careers',
 'test-detail.html':'diagnostic test details, blood test price, lab report time, test preparation, pathology test Bengaluru',
 'package-detail.html':'health checkup package details, full body checkup price, included blood tests, preventive screening Bengaluru'
}
SEO_COPY='''<section class="section seo-copy" aria-labelledby="seo-copy-title">
  <div class="wrap seo-copy__inner">
    <p class="eyebrow">GRANADA LABS · BENGALURU</p>
    <h2 id="seo-copy-title">Diagnostic Tests and Preventive Health Checkups in Bengaluru</h2>
    <p>Granada Labs helps individuals and families make informed decisions about their health with accessible diagnostic testing and preventive health checkup options in Bengaluru. Explore a wide catalogue of blood tests and laboratory investigations, compare transparent offer prices, review available report timelines and choose the tests or health packages that match your requirements. The catalogue includes common investigations as well as tests related to blood counts, thyroid function, diabetes, cholesterol, vitamins, hormones and other areas of health.</p>
    <p>Looking for a blood test in Bengaluru or a diagnostic laboratory in Indiranagar? Granada Labs provides information to help you understand the available tests before you book. You can browse individual lab tests, view preventive screening packages for different age groups and health needs, and check the inclusions of each package. For added convenience, request home sample collection where service coverage and appointment slots are available. Booking enquiries can be made through WhatsApp, so the team can help confirm availability, collection details and the next steps.</p>
    <p>Preventive screening can be one part of a broader approach to wellbeing. The right test and the timing of a test depend on your age, symptoms, medical history and advice from a qualified healthcare professional. Always follow your clinician’s instructions for fasting, sample collection and interpretation of results. Granada Labs aims to make diagnostic information easier to access through clear test listings, health package details and helpful booking support. Browse the test catalogue, compare health checkup packages or contact the team to ask about diagnostic services in Bengaluru.</p>
  </div>
</section>'''
FAQ=[['How can I book a test?','Add tests to your cart and tap “Checkout on WhatsApp”. Our team confirms the slot, final price and payment options on WhatsApp.'],['Do all tests require fasting?','No. Requirements vary by test. Follow the instructions supplied by the ordering clinician or laboratory.'],['When will reports be ready?','Routine tests are typically reported in 4 hours; specialised tests take longer. The turnaround is shown on every test card.'],['Can I reschedule?','Yes — message us on WhatsApp with your booking reference and we will move your slot.'],['Are home collections available everywhere?','Home collection depends on your area and slot availability. Call or WhatsApp us to check.']]
org={"@context":"https://schema.org","@type":["DiagnosticLab","LocalBusiness"],"@id":URL+"/#org","name":"Granada Labs","legalName":"Granada Labs Healthcare Private Limited","url":URL+"/","logo":URL+"/assets/icons/icon-512.png","image":URL+"/assets/images/og-image.jpg","telephone":"+919686706653","email":"info@GranadaHealthLabs.com","slogan":"Know more. Worry less.","address":{"@type":"PostalAddress","streetAddress":"#17, 2nd Floor, 7th Main Road, II Stage, Indiranagar","addressLocality":"Bengaluru","addressRegion":"Karnataka","postalCode":"560038","addressCountry":"IN"},"priceRange":"₹","areaServed":"Bengaluru"}
def ld(o): return '<script type="application/ld+json">'+json.dumps(o,ensure_ascii=False,separators=(',',':'))+'</script>'
ICONS='''<link rel="icon" href="favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon-32.png"><link rel="icon" type="image/png" sizes="16x16" href="assets/icons/favicon-16.png"><link rel="apple-touch-icon" sizes="180x180" href="assets/icons/apple-touch-icon.png"><link rel="manifest" href="site.webmanifest"><meta name="theme-color" content="#B40023">'''
def pk_ld():
    items=[{"@type":"ListItem","position":i+1,"item":{"@type":"Product","name":p['name'],"sku":p['code'],"url":f"{URL}/package-detail.html?id={p['id']}","offers":{"@type":"Offer","priceCurrency":"INR","price":p['price'],"availability":"https://schema.org/InStock"}}} for i,p in enumerate([x for x in P if x['type']=='checkup'])]
    return {"@context":"https://schema.org","@type":"ItemList","name":"Health checkup packages","itemListElement":items}
def noscript(kind):
    esc=html.escape
    if kind=='packages':
        rows=''.join(f"<li><b>{esc(p['name'])}</b> ({esc(p['code'])}) — Offer price ₹{p['price']}{' (Original price ₹%d)'%p['mrp'] if p['mrp']>p['price'] else ''}{(': '+esc(', '.join(p['inc']))) if p.get('inc') else ''}</li>" for p in P if p['type']=='checkup')
        return f'<noscript><div class="wrap"><h2>Health packages</h2><ul>{rows}</ul></div></noscript>'
    rows=''.join(f"<tr><td>{esc(p['code'])}</td><td>{esc(p['name'])}</td><td>{esc((p.get('report') or '').replace('Report: ',''))}</td><td><s>₹{p['mrp']}</s></td><td>₹{p['price']}</td></tr>" for p in P if p['type']!='checkup')
    return f'<noscript><div class="wrap"><h2>All tests and offer prices</h2><div style="overflow-x:auto"><table class="page-table"><thead><tr><th>Code</th><th>Test</th><th>Report</th><th>Original price</th><th>Offer price</th></tr></thead><tbody>{rows}</tbody></table></div></div></noscript>'
for f in glob.glob(SITE+'/*.html'):
    n=os.path.basename(f)
    if n not in PAGES: continue
    s=open(f,encoding='utf8').read()
    # strip any earlier injection
    s=re.sub(r'<!--seo-->.*?<!--/seo-->','',s,flags=re.S)
    t,d,idx=PAGES.get(n,(None,None,True))
    if t:
        s=re.sub(r'<title>.*?</title>','<title>'+html.escape(t,quote=False)+'</title>',s,count=1,flags=re.S)
        s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="'+html.escape(d)+'">',s,count=1)
    s=re.sub(r'<link rel="icon"[^>]*>','',s)
    canon=URL+'/'+('' if n=='index.html' else n)
    extra=[ICONS,f'<link rel="canonical" href="{canon}">']
    if idx and n in KEYWORDS: extra.append('<meta name="keywords" content="'+html.escape(KEYWORDS[n],quote=True)+'">')
    extra.append('<meta name="robots" content="index,follow,max-image-preview:large">' if idx else '<meta name="robots" content="noindex,nofollow">')
    if idx:
        extra+=[f'<meta property="og:type" content="website"><meta property="og:site_name" content="Granada Labs"><meta property="og:locale" content="en_IN"><meta property="og:title" content="{html.escape(t)}"><meta property="og:description" content="{html.escape(d)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{URL}/assets/images/og-image.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="Granada Labs – People’s Trust">',
                f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{html.escape(t)}"><meta name="twitter:description" content="{html.escape(d)}"><meta name="twitter:image" content="{URL}/assets/images/og-image.jpg">',
                '<link rel="alternate" type="application/pdf" href="assets/Granada-Labs-Price-List.pdf" title="Granada Labs price list (PDF)">']
        extra.append(ld(org))
        if n=='index.html': extra.append(ld({"@context":"https://schema.org","@type":"WebSite","name":"Granada Labs","url":URL+"/","inLanguage":"en-IN"}))
        if n=='packages.html': extra.append(ld(pk_ld()))
        if n=='faq.html': extra.append(ld({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]}))
        if n not in('index.html',): extra.append(ld({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":URL+"/"},{"@type":"ListItem","position":2,"name":t.split(' | ')[0].split(' – ')[0],"item":canon}]}))
    block='<!--seo-->'+''.join(extra)+'<!--/seo-->'
    s=s.replace('</title>','</title>'+block,1)
    if n=='index.html' and 'id=\"seo-copy-title\"' not in s:
        s=s.replace('</main>',SEO_COPY+'</main>',1)
    # hero copy
    s=s.replace('Search the sample catalogue and open an individual test page. Test availability','Search every test by name or code, see offer prices and report times, and open any test for details. Availability')
    s=s.replace('Search every test by name or code, see net rates and report times, and open any test for details. Availability','Search every test by name or code, see offer prices and report times, and open any test for details. Availability')
    s=s.replace('see net rates and report times','see offer prices and report times')
    s=s.replace('Prices are net rates and are confirmed when you book.','Original prices are ₹500 above offer prices. Prices are confirmed when you book.')
    s=s.replace('Compare illustrative checkup packages. Package inclusions and clinical suitability require medical review.','Compare preventive checkup packages, see every test included and the offer price, then book on WhatsApp.')
    s=s.replace('Compare preventive checkup packages, see every test included and the net rate, then book on WhatsApp.','Compare preventive checkup packages, see every test included and the offer price, then book on WhatsApp.')
    s=s.replace('Explore sample employee screening services and submit a demo enquiry.','Explore employee screening services and send us a corporate enquiry.')
    s=s.replace('A sample partnership enquiry page. No doctor portal or order workflow','Partner with Granada Labs for diagnostic support. Send a partnership enquiry and we will get back to you. ')
    if n in('tests.html','packages.html'):
        kind='tests' if n=='tests.html' else 'packages'
        pattern=r'<noscript><div class="wrap"><h2>(?:Health packages|All tests and [^<]+)</h2>.*?</noscript>'
        if re.search(pattern,s,flags=re.S):
            s=re.sub(pattern,lambda _:noscript(kind),s,count=1,flags=re.S)
        else:
            s=s.replace('</main>',noscript(kind)+'</main>',1)
    # footer PDF link
    if 'Price List (PDF)' not in s:
        s=s.replace('<a href="categories.html">Health Categories</a>','<a href="categories.html">Health Categories</a><br><a href="assets/Granada-Labs-Price-List.pdf" download="Granada-Labs-Price-List.pdf" data-no-pt>Price List (PDF)</a>',1)
    open(f,'w',encoding='utf8').write(s)
# sitemap + robots
pages=[n for n,(t,d,i) in PAGES.items() if i and n not in('test-detail.html','package-detail.html')]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{URL}/{"" if n=="index.html" else n}</loc><changefreq>{"weekly" if n in("index.html","tests.html","packages.html") else "monthly"}</changefreq><priority>{1.0 if n=="index.html" else 0.8 if n in("tests.html","packages.html") else 0.5}</priority></url>\n' for n in pages)
if os.path.isfile(SITE+'/genetic-testing.html'):
    sm+=f'<url><loc>{URL}/genetic-testing.html</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>\n'
sm+=''.join(f'<url><loc>{URL}/package-detail.html?id={p["id"]}</loc><priority>0.6</priority></url>\n' for p in P if p['type']=='checkup')
sm+='</urlset>\n'
open(SITE+'/sitemap.xml','w').write(sm)
open(SITE+'/robots.txt','w').write(f'User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /account.html\nDisallow: /cart.html\n\nSitemap: {URL}/sitemap.xml\n')
print('seo ok')
