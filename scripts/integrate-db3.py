import re

with open('/home/z/my-project/src/app/page.tsx', 'r') as f:
    lines = f.readlines()

result = []
i = 0
while i < len(lines):
    line = lines[i]
    
    # Replace const hardcoded data with let + mutable pattern
    if line.strip().startswith('const TIMELINE_DATA ='):
        result.append(line.replace('const TIMELINE_DATA', 'let TIMELINE_DATA'))
    elif line.strip().startswith('const TESTIMONIALS_DATA ='):
        result.append(line.replace('const TESTIMONIALS_DATA', 'let TESTIMONIALS_DATA'))
    elif line.strip().startswith('const NEWS_DATA ='):
        result.append(line.replace('const NEWS_DATA', 'let NEWS_DATA'))
    elif line.strip().startswith('const FAQ_DATA ='):
        result.append(line.replace('const FAQ_DATA', 'let FAQ_DATA'))
    elif line.strip().startswith('const GALLERY_DATA ='):
        result.append(line.replace('const GALLERY_DATA', 'let GALLERY_DATA'))
    elif line.strip().startswith('const HERO_PHOTO_URL ='):
        result.append(line.replace('const HERO_PHOTO_URL', 'let HERO_PHOTO_URL'))
    else:
        result.append(line)
    
    i += 1

content = ''.join(result)

# Now add the DB integration after handleContactOpen in the Home function
insert_point = '  const handleContactOpen = useCallback(() => setContactOpen(true), []);'

db_code = '''

  // ========== DATABASE CONTENT INTEGRATION ==========
  const [dbRefresh, setDbRefresh] = useState(0);
  useEffect(() => {
    fetch('/api/site-data')
      .then(r => r.json())
      .then(data => {
        if (!data) return;
        // Update module-level data from DB when available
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
        // Force re-render to pick up changes
        setDbRefresh(prev => prev + 1);
      })
      .catch(() => {});
  }, []);
  // Prevent unused variable warning
  void dbRefresh;
  // ========== END DATABASE INTEGRATION ==========
'''

if insert_point in content:
    content = content.replace(insert_point, insert_point + db_code)
else:
    print('ERROR: Could not find insert point!')
    exit(1)

with open('/home/z/my-project/src/app/page.tsx', 'w') as f:
    f.write(content)

print('Done! Database integration applied to page.tsx')
