export type Theme = 'light' | 'dark';

/** The colour of the frame, `--frame` in globals.css, for the bar that the phone draws itself. */
export const FRAME: Record<Theme, string> = { light: '#efe8fd', dark: '#120d20' };

/** What someone chose, or null while the panel follows their device. */
export const chosenTheme = (cookie: string | undefined): Theme | null => (cookie === 'light' || cookie === 'dark' ? cookie : null);
