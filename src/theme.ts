// Qrator design system — chic editorial / earthy palette
// Ported from the Claude Design prototype (Qrator.dc.html)

export const palette = {
  // Brand earthy palette
  spaceCadet: '#25344F', // primary ink / navy
  slateGray: '#617891',
  tan: '#D5B893',
  coffee: '#6F4D38',
  caputMortuum: '#632024', // action / accent maroon

  // Surfaces
  canvas: '#F2EBDF', // app background (the warm cream)
  canvasAlt: '#EAE2D3',
  surface: '#FBF6EC', // cards / inputs
  bezel: '#1A2436', // dark reading view / camera bg

  // Lines & text
  line: '#E6DCC9',
  lineInput: '#E0D4C0',
  ink: '#25344F',
  body: '#3A3833',
  bodyMuted: '#56544D',
  muted: '#8A8475',
  faint: '#A89E89',
  faintest: '#B6AC97',
  accentLabel: '#9A6A4B',
};

export const fonts = {
  // Newsreader — editorial serif (display)
  display: 'Newsreader_500Medium',
  displaySemi: 'Newsreader_600SemiBold',
  displayReg: 'Newsreader_400Regular',
  displayItalic: 'Newsreader_500Medium_Italic',
  displayItalicSemi: 'Newsreader_600SemiBold_Italic',
  // Hanken Grotesk — UI sans
  ui: 'HankenGrotesk_400Regular',
  uiMed: 'HankenGrotesk_500Medium',
  uiSemi: 'HankenGrotesk_600SemiBold',
  uiBold: 'HankenGrotesk_700Bold',
  uiExtra: 'HankenGrotesk_800ExtraBold',
  // Yeseva One — the gradient "Q" logo
  logo: 'YesevaOne_400Regular',
};

// Shared gradient stops for the Q logo / orb sweep
export const brandGradient = ['#617891', '#25344F', '#6F4D38', '#632024'] as const;
