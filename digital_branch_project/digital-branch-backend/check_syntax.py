
import re

def check_balance(filename):
    with open(filename, 'r') as f:
        lines = f.readlines()

    stack = []
    
    # Regex for tags
    # <tag ...> or </tag> or <tag ... />
    tag_re = re.compile(r'</?(\w+)[^>]*>')
    
    for i, line in enumerate(lines):
        # Remove strings to avoid parsing mismatch inside strings
        # Simple hack: remove content between quotes
        clean_line = re.sub(r'"[^"]*"', '""', line)
        clean_line = re.sub(r"'[^']*'", "''", clean_line)
        
        matches = tag_re.finditer(clean_line)
        for match in matches:
            tag_str = match.group(0)
            tag_name = match.group(1)
            
            if '/' in tag_str and tag_str.endswith('/>'): # Self closing
                continue
            
            if tag_str.startswith('</'):
                if not stack:
                    print(f"Error: Unexpected closing tag <{tag_name}> at line {i+1}")
                    return
                last_tag = stack.pop()
                if last_tag != tag_name:
                    print(f"Error: Mismatched tag at line {i+1}. Expected closing </{last_tag}>, found </{tag_name}>")
                    return
            else:
                # Opening tag
                # Check if it's not a self-closing void tag (in HTML5 strict sense for React)
                if tag_name not in ['img', 'input', 'br', 'hr']:
                    stack.append(tag_name)

    if stack:
        print(f"Error: Unclosed tags remaining: {stack}")
    else:
        print("Structure seems balanced.")

check_balance(r"c:\Users\tejas\digital-branch-web\app\dashboard\page.tsx")
