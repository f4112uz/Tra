// v2 look: a grey world with exactly ONE coloured object (the minyak angin).
export const G = {
  skin: '#AFACA3', skinLight: '#C4C1B8', skinShade: '#827F78', skinDeep: '#57554F', eye: '#E6E5DF', ink: '#161615',
  hair: '#1C1C1B', hairLight: '#343432', shirt: '#8B8C86', shirtLight: '#A4A59E', shirtDark: '#6B6C67', shirtDeep: '#474844',
  set: '#2A2B29', setMid: '#454643', setLight: '#777873', paper: '#D9D8D1', amber: '#F0A021', amberDark: '#C2710C',
};
export const grey = (v) => { const h = Math.max(0, Math.min(255, Math.round(v))); return `rgb(${h},${h},${Math.max(0, h - 2)})`; };
export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
