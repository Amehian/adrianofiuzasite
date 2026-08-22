import re

with open('/home/z/my-project/src/app/page.tsx', 'r') as f:
    content = f.read()

# 1. Add imports for SiteDataProvider and useSiteData
old_import = "import { projectsData, otherInitiatives } from '@/data/projects';"
new_import = """import { projectsData, otherInitiatives } from '@/data/projects';
import { SiteDataProvider, useSiteData, type SiteData } from '@/hooks/use-site-data';"""
content = content.replace(old_import, new_import)

old_import2 = "import { propostasData } from '@/data/propostas';"
new_import2 = """import { propostasData } from '@/data/propostas';
import { SiteDataProvider, useSiteData, type SiteData } from '@/hooks/use-site-data';"""
# Only add once
if 'use-site-data' not in content:
    content = content.replace(old_import2, new_import2)

# 2. Wrap the return statement of Home with SiteDataProvider
# First, add the siteData state before the return statement
# Find 'return (' in the Home function (the main return)
home_return = '''  return (
    <SiteDataProvider data={siteData}>'''

# Find the handleContactOpen line and add state after it
insert_point = '  const handleContactOpen = useCallback(() => setContactOpen(true), []);'

state_code = '''

  // ========== DATABASE CONTENT ==========
  const [siteData, setSiteData] = useState<SiteData | null>(null);
  useEffect(() => {
    fetch('/api/site-data')
      .then(r => r.json())
      .then(data => setSiteData(data))
      .catch(() => {});
  }, []);
  // ========== END DATABASE CONTENT ==========
'''

if insert_point in content:
    content = content.replace(insert_point, insert_point + state_code)
else:
    print('ERROR: Could not find insert point!')
    exit(1)

print('Step 1 done: Added state')

# Now find the main return of Home and wrap with SiteDataProvider
# The return of Home starts with '  return (' followed by a large JSX
# We need to find the specific return that's the main one (not in sub-components)
# Since we're after line 3700+, we can do a targeted replacement

# Actually, let's find the return and add the provider after the opening div
# The Home component returns a div with the PageTransition wrapper
old_return = '''  return (
    <PageTransition>'''
new_return = '''  return (
    <SiteDataProvider data={siteData}>
    <PageTransition>'''
content = content.replace(old_return, new_return, 1)

# Find the closing tag and add the provider closing
# The return ends with </PageTransition> followed by )
old_close = '''    </PageTransition>
  );
}'''
new_close = '''    </PageTransition>
    </SiteDataProvider>
  );
}'''
content = content.replace(old_close, new_close, 1)

print('Step 2 done: Wrapped with SiteDataProvider')

# 3. Now add a wrapper component that provides HeroSection data
# This is complex because the sub-components don't have access to siteData directly
# Let's use a different approach: create a component that wraps each section

with open('/home/z/my-project/src/app/page.tsx', 'w') as f:
    f.write(content)

print('Done! SiteDataProvider integrated into page.tsx')
