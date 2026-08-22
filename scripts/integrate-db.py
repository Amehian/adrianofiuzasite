import re

with open('/home/z/my-project/src/app/page.tsx', 'r') as f:
    content = f.read()

# 1. Add siteData interface and state after the existing state declarations
site_data_code = '''
  // ========== DATABASE-INTEGRATED CONTENT ==========
  interface SiteData {
    candidate: { id: string; name: string; photoUrl: string; bannerUrl: string; description: string; info: string } | null;
    proposals: any[];
    projects: any[];
    videos: any[];
    news: any[];
    trajectory: any[];
    supporterVoices: any[];
    supporterWall: any[];
    gallery: any[];
    events: any[];
    socialLinks: any[];
    documents: any[];
    faqs: any[];
  }
  const [siteData, setSiteData] = useState<SiteData | null>(null);

  useEffect(() => {
    fetch('/api/site-data')
      .then(r => r.json())
      .then(data => setSiteData(data))
      .catch(() => {});
  }, []);

  // Computed data: use DB when available, fallback to hardcoded
  const dbHeroPhoto = siteData?.candidate?.photoUrl || HERO_PHOTO_URL;
  const dbTimeline = siteData && siteData.trajectory.length > 0
    ? siteData.trajectory.map((t: any) => ({ year: t.year, title: t.title, description: t.description, imageUrl: t.imageUrl }))
    : TIMELINE_DATA;
  const dbTestimonials = siteData && siteData.supporterVoices.length > 0
    ? siteData.supporterVoices.map((t: any) => ({ name: t.name, role: t.role, quote: t.quote, photoUrl: t.photoUrl }))
    : TESTIMONIALS_DATA;
  const dbNews = siteData && siteData.news.length > 0
    ? siteData.news.map((n: any) => ({ text: n.title, date: n.date }))
    : NEWS_DATA;
  const dbGallery = siteData && siteData.gallery.length > 0
    ? siteData.gallery.map((g: any) => ({ src: g.url, alt: g.caption || g.title, caption: g.caption || g.title, featured: g.featured }))
    : GALLERY_DATA;
  const dbProposals = siteData && siteData.proposals.length > 0
    ? siteData.proposals.map((p: any) => ({ ...p, items: typeof p.items === 'string' ? JSON.parse(p.items) : (p.items || []) }))
    : propostasData;
  const dbProjects = siteData && siteData.projects.length > 0
    ? siteData.projects.map((p: any) => ({ ...p, images: typeof p.images === 'string' ? JSON.parse(p.images) : (p.images || []) }))
    : projectsData;
  const dbSocialLinks = siteData && siteData.socialLinks.length > 0
    ? siteData.socialLinks
    : undefined;
  const dbEvents = siteData?.events || [];
  const dbFaqs = siteData && siteData.faqs.length > 0
    ? siteData.faqs.map((f: any) => ({ question: f.question, answer: f.answer }))
    : FAQ_DATA;
  const dbSupporterWall = siteData?.supporterWall || [];
  const dbVideos = siteData?.videos || [];
  // ========== END DATABASE INTEGRATION ==========
'''

# Insert after handleContactOpen
insert_after = '  const handleContactOpen = useCallback(() => setContactOpen(true), []);'
if insert_after not in content:
    print('ERROR: Could not find insertion point!')
    exit(1)

content = content.replace(insert_after, insert_after + '\n' + site_data_code)

# 2. Replace HERO_PHOTO_URL with dbHeroPhoto in JSX
content = content.replace('{HERO_PHOTO_URL}', '{dbHeroPhoto}')

# 3. Replace TIMELINE_DATA usage
content = content.replace('{TIMELINE_DATA.map((item, i) =>', '{dbTimeline.map((item, i) =>')

# 4. Replace TESTIMONIALS_DATA usage
content = content.replace('{TESTIMONIALS_DATA.map((item, i) =>', '{dbTestimonials.map((item, i) =>')

# 5. Replace NEWS_DATA usages
content = content.replace('{[...NEWS_DATA, ...NEWS_DATA].map((news, i) =>', '{[...dbNews, ...dbNews].map((news, i) =>')
content = content.replace('{NEWS_DATA.slice(0, 3).map((news, i) =>', '{dbNews.slice(0, 3).map((news, i) =>')

# 6. Replace GALLERY_DATA usages
content = content.replace('GALLERY_DATA.length', 'dbGallery.length')
content = content.replace('{GALLERY_DATA.map((item, i) =>', '{dbGallery.map((item, i) =>')
content = content.replace('GALLERY_DATA[lightboxIndex].src', 'dbGallery[lightboxIndex!].src')
content = content.replace('GALLERY_DATA[lightboxIndex].alt', 'dbGallery[lightboxIndex!].alt')
content = content.replace('{GALLERY_DATA[lightboxIndex].caption}', '{dbGallery[lightboxIndex!].caption}')

# 7. Replace FAQ_DATA usages
content = content.replace('return FAQ_DATA;', 'return dbFaqs;')
content = content.replace('return FAQ_DATA.filter(', 'return dbFaqs.filter(')
# Handle the indexOf in expandedItems calculation
while 'FAQ_DATA.indexOf(item)' in content:
    content = content.replace('FAQ_DATA.indexOf(item)', 'dbFaqs.indexOf(item)')

# 8. Replace propostasData usages
content = content.replace('{propostasData.map((proposta, i) =>', '{dbProposals.map((proposta, i) =>')

# 9. Replace projectsData usage
content = content.replace('{projectsData.map((project, i) =>', '{dbProjects.map((project, i) =>')

# 10. Replace socialLinks
old_social = """  const socialLinks = [
    { label: 'Instagram', href: 'https://instagram.com/adrianofiuzza', icon: Instagram },
    { label: 'TikTok', href: '#', icon: Music },
    { label: 'Twitter/X', href: '#', icon: Globe },
    { label: 'YouTube', href: '#', icon: Globe },
    { label: 'WhatsApp', href: 'https://wa.me/5561999999999', icon: MessageCircle },
  ];"""

new_social = """  const socialLinks = dbSocialLinks && dbSocialLinks.length > 0
    ? dbSocialLinks.map((l: any) => ({
        label: l.label || l.platform,
        href: l.url,
        icon: Globe,
      }))
    : [
        { label: 'Instagram', href: 'https://instagram.com/adrianofiuzza', icon: Instagram },
        { label: 'TikTok', href: '#', icon: Music },
        { label: 'Twitter/X', href: '#', icon: Globe },
        { label: 'YouTube', href: '#', icon: Globe },
        { label: 'WhatsApp', href: 'https://wa.me/5561999999999', icon: MessageCircle },
      ];"""
content = content.replace(old_social, new_social)

with open('/home/z/my-project/src/app/page.tsx', 'w') as f:
    f.write(content)

print('Done! Database integration applied to page.tsx')
