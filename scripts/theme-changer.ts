import * as fs from 'fs';
import * as path from 'path';

const REPLACEMENTS: Record<string, string> = {
  'bg-indigo-600': 'bg-slate-900',
  'hover:bg-indigo-600': 'hover:bg-slate-800',
  'hover:bg-indigo-700': 'hover:bg-black',
  'text-indigo-600': 'text-slate-900',
  'text-indigo-700': 'text-black',
  'hover:text-indigo-600': 'hover:text-black',
  'border-indigo-600': 'border-slate-900',
  'border-indigo-500': 'border-slate-900',
  'border-indigo-200': 'border-slate-300',
  'border-indigo-100': 'border-slate-200',
  'hover:border-indigo-200': 'hover:border-slate-300',
  'focus:border-indigo-500': 'focus:border-slate-900',
  'ring-indigo-500': 'ring-slate-900',
  'focus:ring-indigo-500/20': 'focus:ring-slate-900/20',
  'shadow-indigo-500/30': 'shadow-slate-900/20',
  'shadow-indigo-500': 'shadow-slate-900',
  'bg-indigo-50': 'bg-slate-100',
  'hover:bg-indigo-100': 'hover:bg-slate-200',
  'bg-indigo-100': 'bg-slate-200',
  'from-indigo-600': 'from-slate-900',
  'to-purple-600': 'to-slate-800',
  'text-indigo-500': 'text-slate-700',
  'bg-purple-50': 'bg-slate-100',
  'text-purple-600': 'text-slate-800',
  'text-purple-700': 'text-slate-900',
};

function processDirectory(directory: string) {
  const files = fs.readdirSync(directory);

  for (const file of files) {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (stat.isFile() && (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts'))) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let original = content;

      for (const [oldClass, newClass] of Object.entries(REPLACEMENTS)) {
        // Use regex with word boundaries or simple string replace for tailwind classes
        // It's safer to use split/join for precise string replacement
        content = content.split(oldClass).join(newClass);
      }

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

const srcDir = path.join(__dirname, '..', 'src');
console.log('Starting theme replacement in', srcDir);
processDirectory(srcDir);
console.log('Done.');
