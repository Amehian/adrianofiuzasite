#!/usr/bin/env python3
"""Update all admin pages to use useAdminTheme() hook instead of hard-coded colors."""

import re
import os

PAGES_DIR = "/home/z/my-project/src/app/admin"

# Pages to skip (already manually updated)
SKIP = {"page.tsx", "candidato/page.tsx", "usuarios/page.tsx", "login/page.tsx"}

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()
    
    original = content
    
    # Check if already uses useAdminTheme
    if "useAdminTheme" in content:
        print(f"  SKIP (already has useAdminTheme): {filepath}")
        return False
    
    # Add import
    if "from '@/lib/admin-theme'" not in content:
        # Add after the last import or at the beginning
        content = content.replace(
            "import { toast } from 'sonner';",
            "import { toast } from 'sonner';\nimport { useAdminTheme } from '@/lib/admin-theme';"
        )
        if "from '@/lib/admin-theme'" not in content:
            # Try after 'use client'
            content = content.replace(
                "'use client';",
                "'use client';\n\nimport { useAdminTheme } from '@/lib/admin-theme';"
            )
    
    # Add hook inside component function
    # Find the function definition
    func_match = re.search(r'(export default function \w+\([^)]*\)\s*\{)', content)
    if not func_match:
        print(f"  SKIP (no function found): {filepath}")
        return False
    
    func_end = func_match.end()
    # Check if there's already a const [ loading
    loading_match = re.search(r'\n(\s+)const \[loading', content[func_end:])
    if loading_match:
        indent = loading_match.group(1)
        insert_pos = func_end + loading_match.start()
        content = content[:insert_pos] + f"\n{indent}const {{ cls }} = useAdminTheme();" + content[insert_pos:]
    else:
        indent = '  '
        content = content[:func_end] + f"\n  const {{ cls }} = useAdminTheme();" + content[func_end:]
    
    # Now do color replacements - but ONLY in JSX, not in strings or object literals
    # Strategy: replace in className strings only
    
    # Replace header titles
    content = re.sub(
        r'text-2xl font-bold text-white font-\[family-name:var\(--font-anton\)\] tracking-wide',
        f'text-2xl font-bold {{cls.headerTitle}} font-[family-name:var(--font-anton)] tracking-wide',
        content
    )
    
    # Replace "text-gray-400 text-sm" after headers (subtitle)
    content = re.sub(
        r'text-gray-400 text-sm(?!.*text-gray-400)',
        f'{{cls.headerSub}} text-sm',
        content
    )
    
    # Replace card backgrounds and borders
    content = content.replace('bg-[#111] border border-[#ff8608]/10', f'{{cls.card}} border {{cls.cardBorder}}')
    
    # Replace input backgrounds
    content = content.replace('bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]', f'{{cls.input}}')
    content = content.replace('bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]', f'{{cls.input}}')
    
    # Replace dialog backgrounds
    content = content.replace('bg-[#1a1a1a] border-gray-700 text-white', f'{{cls.dialogBg}} border {{cls.dialogBorder}} text-white')
    
    # Replace outline buttons
    content = content.replace('border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white', f'{{cls.btnOutline}}')
    
    # Replace text colors in specific patterns
    content = content.replace('text-white font-semibold', f'{{cls.text}} font-semibold')
    content = content.replace('text-white truncate', f'{{cls.text}} truncate')
    
    # Replace empty state text
    content = content.replace('text-center text-gray-500 py-12', f'text-center {{cls.emptyText}} py-12')
    
    # Replace label colors
    content = content.replace('text-sm font-medium text-gray-300', f'text-sm font-medium {{cls.label}}')
    
    # Replace search icon color
    content = content.replace('text-gray-500"', f'{{cls.textMuted}}"')
    
    # Replace specific remaining patterns
    content = content.replace('text-xs text-gray-500', f'text-xs {{cls.textMuted}}')
    content = content.replace('text-xs text-gray-600', f'text-xs {{cls.textMuted}}')
    
    # Replace table text colors
    content = content.replace('text-left p-3 font-medium text-gray-400', f'text-left p-3 font-medium {{cls.textSecondary}}')
    content = content.replace('border-b border-gray-800', f'border-b {{cls.border}}')
    content = content.replace('border-b border-gray-800/50', f'border-b {{cls.border}}')
    content.replace('last:border-0 hover:bg-white/5', f'last:border-0 {{cls.hover}}')
    
    # Replace remaining hard-coded text-white in JSX (careful not to replace in strings)
    # Only replace text-white when used as className, not as literal text
    
    if content != original:
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"  UPDATED: {filepath}")
        return True
    else:
        print(f"  NO CHANGES: {filepath}")
        return False

# Process all page.tsx files in admin directory
updated = 0
for root, dirs, files in os.walk(PAGES_DIR):
    for fname in files:
        if fname != 'page.tsx':
            continue
        rel = os.path.relpath(os.path.join(root, fname), PAGES_DIR)
        if rel in SKIP:
            print(f"  SKIP (manual): {rel}")
            continue
        filepath = os.path.join(root, fname)
        if process_file(filepath):
            updated += 1

print(f"\nTotal updated: {updated} files")
