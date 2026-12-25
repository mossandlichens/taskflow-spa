import { MoonIcon, SunIcon } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { type Theme, themeSchema } from './theme-schema';
import { useThemeStore } from './theme-store';
import { useIsDark } from './use-theme';

const themeNames = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
} as const satisfies Record<Theme, string>;

export function ThemeMenu() {
  const theme = useThemeStore((state) => state.theme);
  const chooseTheme = useThemeStore((state) => state.chooseTheme);
  const Icon = useIsDark() ? MoonIcon : SunIcon;

  const choose = (value: unknown) => {
    if (!chooseTheme(themeSchema.parse(value)).ok) {
      toast.warning('This theme could not be saved, so a reload will undo it.');
    }
  };

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={<Button variant="outline" size="icon" />}
              aria-label={`Theme: ${themeNames[theme]}`}
            />
          }
        >
          <Icon aria-hidden />
        </TooltipTrigger>
        <TooltipContent side="bottom">Change theme</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={choose}>
          {themeSchema.options.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} closeOnClick>
              {themeNames[option]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
