import { useTheme } from '../../app/theme';

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  return <label className="flex items-center gap-2 text-sm text-muted">
    <span>Theme</span>
    <select className="field w-auto!" value={theme} onChange={(event) => {
      const value = event.target.value;
      if (value === 'light' || value === 'dark' || value === 'system') setTheme(value);
    }}>
      <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
    </select>
  </label>;
}
