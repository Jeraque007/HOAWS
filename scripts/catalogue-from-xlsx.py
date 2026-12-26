"""
Builds src/data/catalogue.js from the Humenera pricing workbook.

    python scripts/catalogue-from-xlsx.py [path/to/workbook.xlsx]

Only the "Original USD" column is used: every price on the site is in US dollars.
Re-run this whenever the workbook changes, then rebuild the site. The generated
file is read by the browser (shop, cart, pricing) and by the serverless
checkout function, so the price a customer sees is the price they are charged.

Standard library only (no openpyxl needed).
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_BOOK = ROOT / 'private' / 'Humenera_South_Africa_Pricing_Review_UPDATED.xlsx'
OUT = ROOT / 'src' / 'data' / 'catalogue.js'

NS = {
    'm': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
}

# Workbook section -> shop category. Sections that cover the same ground share
# a category so the shop is not split into near-duplicate lists.
CATEGORY_MAP = {
    'A. Basic website services': 'website-build',
    'B. Professional website features': 'website-features',
    'C. Advanced website services': 'advanced-website',
    'D. Search visibility and performance': 'seo',
    'E. Managed services': 'monthly',
    '1. Website expansion': 'website-expansion',
    '2. Branding and graphic design': 'branding',
    '3. Advertising and promotional content': 'advertising-content',
    '4. Advertising management': 'advertising-management',
    '5. Social media management': 'social-media',
    '6. Email and business communication': 'email',
    '7. Website updates and maintenance': 'updates',
    '8. Ecommerce and product services': 'ecommerce',
    '9. Search engine optimisation and visibility': 'seo',
    '10. Business coaching and DIY support': 'coaching',
    '11. Monthly rental and recurring services': 'monthly',
}

CATEGORIES = [
    ('website-build', 'Website build', 'Plan, design and set up the core pages of your website.'),
    ('website-features', 'Website features', 'Galleries, forms, bookings and other features that help customers act.'),
    ('website-expansion', 'Website expansion', 'Add pages or grow your site to a bigger total size.'),
    ('advanced-website', 'Advanced website', 'Customer accounts, catalogues, carts, dashboards and databases.'),
    ('ecommerce', 'Ecommerce', 'Set up and run an online shop.'),
    ('branding', 'Branding & design', 'Logos, colours, business cards, banners and brochures.'),
    ('advertising-content', 'Adverts & promotions', 'Designed adverts, campaigns and promotional content.'),
    ('advertising-management', 'Advertising management', 'Set up and manage paid campaigns. Ad spend is paid separately.'),
    ('social-media', 'Social media', 'Profiles, posts, scheduling and community management.'),
    ('email', 'Email & communication', 'Business email, newsletters and automated messages.'),
    ('seo', 'Search & performance', 'Get found on search engines and keep your site fast and secure.'),
    ('updates', 'Updates & maintenance', 'Small edits, product uploads, checks and repairs.'),
    ('monthly', 'Monthly services', 'Hosting, maintenance and ongoing management billed every month.'),
    ('coaching', 'Coaching & DIY support', 'Learn to run your own website, socials and online shop.'),
]

PRICE_RE = re.compile(r'^(From )?\$(\d+(?:\.\d+)?)(?:/(month|hour|person|week|session))?$')

# Items whose USD cell omits a unit that the description makes clear.
UNIT_OVERRIDES = {
    'Recurring banner design': 'month',
}


def read_sheets(path):
    z = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS):
            shared.append(''.join(t.text or '' for t in si.iter('{%s}t' % NS['m'])))
    book = ET.fromstring(z.read('xl/workbook.xml'))
    rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    targets = {r.get('Id'): r.get('Target') for r in rels}
    sheets = {}
    for sheet in book.find('m:sheets', NS):
        target = targets[sheet.get('{%s}id' % NS['r'])].lstrip('/')
        if not target.startswith('xl/'):
            target = 'xl/' + target
        rows = []
        for row in ET.fromstring(z.read(target)).iter('{%s}row' % NS['m']):
            cells = {}
            for c in row.findall('m:c', NS):
                col = re.match(r'[A-Z]+', c.get('r')).group(0)
                v = c.find('m:v', NS)
                if c.get('t') == 's' and v is not None:
                    val = shared[int(v.text)]
                elif c.get('t') == 'inlineStr':
                    val = ''.join(x.text or '' for x in c.iter('{%s}t' % NS['m']))
                else:
                    val = v.text if v is not None else ''
                cells[col] = (val or '').strip()
            rows.append(cells)
        sheets[sheet.get('name')] = rows
    return sheets


def clean(text):
    # The workbook predates the rebrand; nothing from the old name may reach the site.
    text = re.sub(r'\bHOAWS\b', 'Humenera', text or '')
    return text.replace('\u2013', '-').replace('\u2014', '-').strip()


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def parse_price(raw, name):
    m = PRICE_RE.match(raw)
    if not m:
        return None
    unit = UNIT_OVERRIDES.get(name) or m.group(3) or 'once'
    return {'usd': float(m.group(2)) if '.' in m.group(2) else int(m.group(2)),
            'from': bool(m.group(1)), 'unit': unit}


def item_rows(rows):
    for cells in rows[3:]:
        if cells.get('A') and cells.get('B') and cells.get('D'):
            yield cells


def build(book_path):
    sheets = read_sheets(book_path)
    items, seen = [], set()
    for sheet_name in ('Phase 1 Catalogue', 'Add-ons and Customise'):
        for cells in item_rows(sheets[sheet_name]):
            section = cells['A']
            category = CATEGORY_MAP.get(section)
            if not category:
                raise SystemExit(f'Unknown workbook section: {section!r} - add it to CATEGORY_MAP')
            name = clean(cells['B'])
            price = parse_price(cells['D'], name)
            if price is None:
                raise SystemExit(f'Cannot read the USD price {cells["D"]!r} for {name!r}')
            key = (name.lower(), price['usd'], price['unit'], price['from'])
            if key in seen:  # the two sheets repeat some services
                continue
            seen.add(key)
            item_id = slug(f'{category}-{name}')
            items.append({
                'id': item_id,
                'category': category,
                'name': name,
                'description': clean(cells.get('C', '')),
                'note': clean(cells.get('F', '')),
                **price,
            })

    packages_sheet = sheets['Packages']
    packages = []
    for cells in item_rows(packages_sheet):
        name = clean(cells['A'])
        if name.startswith('Start from Scratch'):
            continue
        price = parse_price(cells['D'].replace('From $', 'From $'), name)
        packages.append({
            'id': slug(name),
            'name': name,
            'summary': clean(cells.get('B', '')),
            'includes': [clean(p) for p in cells.get('C', '').split(';') if p.strip()],
            'scope': clean(cells.get('F', '')),
            **price,
        })

    ids = [i['id'] for i in items]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        raise SystemExit(f'Duplicate item ids: {sorted(dupes)}')
    return items, packages


def main():
    book = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_BOOK
    items, packages = build(book)
    categories = [{'id': c, 'name': n, 'description': d} for c, n, d in CATEGORIES]
    used = {i['category'] for i in items}
    categories = [c for c in categories if c['id'] in used]
    header = (
        '// GENERATED by scripts/catalogue-from-xlsx.py from the Humenera pricing workbook.\n'
        '// Do not edit by hand: change the workbook and re-run the script.\n'
        '// All prices are US dollars (the workbook\'s "Original USD" column).\n\n'
    )
    body = (
        f'export const categories = {json.dumps(categories, indent=2, ensure_ascii=False)}\n\n'
        f'export const packages = {json.dumps(packages, indent=2, ensure_ascii=False)}\n\n'
        f'export const items = {json.dumps(items, indent=2, ensure_ascii=False)}\n'
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(header + body, encoding='utf-8', newline='\n')
    print(f'Wrote {OUT.relative_to(ROOT)}: {len(items)} services, {len(packages)} packages, {len(categories)} categories.')


if __name__ == '__main__':
    main()
