import re

with open('/home/z/my-project/src/app/page.tsx', 'r') as f:
    content = f.read()

# 1. Replace ONLY the top-level const data declarations (lines 125, 137, 144, 152, 161)
# These are at the module level, not inside functions
# Be precise - only replace lines that start with 'const ' at column 0
lines = content.split('\n')
result = []
for i, line in enumerate(lines):
    stripped = line.strip()
    # Only replace module-level const declarations (not indented)
    if not line.startswith(' ') and not line.startswith('\t'):
        if stripped == 'const HERO_PHOTO_URL = \'/candidato.jpg\';':
            result.append('let HERO_PHOTO_URL = \'/candidato.jpg\';')
            continue
        if stripped.startswith('const TIMELINE_DATA = ['):
            result.append(stripped.replace('const TIMELINE_DATA', 'let TIMELINE_DATA'))
            continue
        if stripped.startswith('const TESTIMONIALS_DATA = ['):
            result.append(stripped.replace('const TESTIMONIALS_DATA', 'let TESTIMONIALS_DATA'))
            continue
        if stripped.startswith('const NEWS_DATA = ['):
            result.append(stripped.replace('const NEWS_DATA', 'let NEWS_DATA'))
            continue
        if stripped.startswith('const FAQ_DATA = ['):
            result.append(stripped.replace('const FAQ_DATA', 'let FAQ_DATA'))
            continue
        if stripped.startswith('const GALLERY_DATA = ['):
            result.append(stripped.replace('const GALLERY_DATA', 'let GALLERY_DATA'))
            continue
    result.append(line)

content = '\n'.join(result)

# 2. Add DB integration in the Home component after handleContactOpen
insert_point = '  const handleContactOpen = useCallback(() => setContactOpen(true), []);'

db_code = '''

  // ========== DATABASE CONTENT INTEGRATION ==========
  const [dbRefresh, setDbRefresh] = useState(0);
  useEffect(() => {
    fetch('/api/site-data')
      .then(r => r.json())
      .then(data => {
        if (!data) return;
        if (data.candidate?.photoUrl) HERO_PHOTO_URL = data.candidate.photoUrl;
        if (data.trajectory && data.trajectory.length > 0) {
          TIMELINE_DATA = data.trajectory.map((t: any) => ({ year: t.year, title: t.title, description: t.description, imageUrl: t.imageUrl }));
        }
        if (data.supporterVoices && data.supporterVoices.length > 0) {
          TESTIMONIALS_DATA = data.supporterVoices.map((t: any) => ({ name: t.name, role: t.role, quote: t.quote, photoUrl: t.photoUrl }));
        }
        if (data.news && data.news.length > 0) {
          NEWS_DATA = data.news.map((n: any) => ({ text: n.title, date: n.date }));
        }
        if (data.gallery && data.gallery.length > 0) {
          GALLERY_DATA = data.gallery.map((g: any) => ({ src: g.url, alt: g.caption || g.title, caption: g.caption || g.title, featured: g.featured }));
        }
        if (data.faqs && data.faqs.length > 0) {
          FAQ_DATA = data.faqs.map((f: any) => ({ question: f.question, answer: f.answer }));
        }
        setDbRefresh(prev => prev + 1);
      })
      .catch(() => {});
  }, []);
  void dbRefresh;
  // ========== END DATABASE INTEGRATION ==========
'''

if insert_point not in content:
    print('ERROR: Could not find insert point!')
    exit(1)

content = content.replace(insert_point, insert_point + db_code)

with open('/home/z/my-project/src/app/page.tsx', 'w') as f:
    f.write(content)

print('Done! Database integration applied to page.tsx')
