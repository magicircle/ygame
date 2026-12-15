// ================= [게임 공통 상수 및 테마 설정 (config.js)] =================
const TABLE_W = 1000, TABLE_H = 500, RAIL = 46;
const PLAY_X = RAIL, PLAY_Y = RAIL;
const PLAY_W = TABLE_W - RAIL * 2, PLAY_H = TABLE_H - RAIL * 2;
let BALL_R = 14.5;
const POCKET_R = 25;
const TARGET_AI_SCORE = 100;

const POCKETS = [
  { x: PLAY_X + 4, y: PLAY_Y + 4, corner: true },
  { x: PLAY_X + PLAY_W * 0.5, y: PLAY_Y - 3, corner: false },
  { x: PLAY_X + PLAY_W - 4, y: PLAY_Y + 4, corner: true },
  { x: PLAY_X + 4, y: PLAY_Y + PLAY_H - 4, corner: true },
  { x: PLAY_X + PLAY_W * 0.5, y: PLAY_Y + PLAY_H + 3, corner: false },
  { x: PLAY_X + PLAY_W - 4, y: PLAY_Y + PLAY_H - 4, corner: true }
];

const POOL_BALL_COLORS = {
  1:  { main: '#eab308', light: '#fef08a', dark: '#854d0e' },
  2:  { main: '#2563eb', light: '#93c5fd', dark: '#1e3a8a' },
  3:  { main: '#dc2626', light: '#fca5a5', dark: '#7f1d1d' },
  4:  { main: '#7e22ce', light: '#d8b4fe', dark: '#4c1d95' },
  5:  { main: '#ea580c', light: '#fdba74', dark: '#7c2d12' },
  6:  { main: '#16a34a', light: '#86efac', dark: '#14532d' },
  7:  { main: '#991b1b', light: '#fca5a5', dark: '#450a0a' },
  8:  { main: '#18181b', light: '#52525b', dark: '#09090b' },
  9:  { main: '#eab308', light: '#fef08a', dark: '#854d0e' },
  10: { main: '#2563eb', light: '#93c5fd', dark: '#1e3a8a' },
  11: { main: '#dc2626', light: '#fca5a5', dark: '#7f1d1d' },
  12: { main: '#7e22ce', light: '#d8b4fe', dark: '#4c1d95' },
  13: { main: '#ea580c', light: '#fdba74', dark: '#7c2d12' },
  14: { main: '#16a34a', light: '#86efac', dark: '#14532d' },
  15: { main: '#991b1b', light: '#fca5a5', dark: '#450a0a' }
};

const CLOTH_THEMES = [
  { name: '블루', main: '#1d5fa7', light: '#2874c7', dark: '#134278', cushion: '#164b87' },
  { name: '그린', main: '#166534', light: '#1f7a42', dark: '#0f4724', cushion: '#12542b' },
  { name: '버건디', main: '#7f1d1d', light: '#992424', dark: '#571212', cushion: '#691717' }
];
