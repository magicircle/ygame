/**
 * theme_fruit.js
 * 과일 진화 게임 (수박게임) - 테마 데이터 및 10단계 이모지 렌더링
 */

window.GAME_THEMES = window.GAME_THEMES || {};

const ANIMAL_THEME = {
    id: 'animal',
    title: '동물 진화 게임',
    scoreLabel: '생명력',
    finalScoreLabel: '최종 생명력',
    bonusScore: 2048,
    bonusTitle: '🎉 전설의 용 승천! 🎉',
    bonusSub: '보너스 +2,048 생명력 획득!',
    guideTitle: '동물 진화 순서 (10단계 용 2개 합체 시 승천하며 보너스 생명력 획득)',
    timerStorageKey: 'animal_drop_timer_enabled',

    stages: [
        { level: 0, name: '병아리', radius: 16, rgb: '255, 77, 109', stroke: 'rgba(201, 24, 74, 0.55)', emoji: '🐤', score: 2, weight: 32 },
        { level: 1, name: '부엉이', radius: 20, rgb: '255, 117, 143', stroke: 'rgba(224, 30, 55, 0.55)', emoji: '🦉', score: 4, weight: 28 },
        { level: 2, name: '꽃게', radius: 24, rgb: '157, 78, 221', stroke: 'rgba(90, 24, 154, 0.55)', emoji: '🦀', score: 8, weight: 22 },
        { level: 3, name: '돌고래', radius: 30, rgb: '255, 158, 0', stroke: 'rgba(232, 93, 4, 0.55)', emoji: '🐬', score: 16, weight: 12 },
        { level: 4, name: '모기', radius: 36, rgb: '230, 57, 70', stroke: 'rgba(155, 34, 38, 0.55)', emoji: '🦟', score: 32, weight: 6 },
        { level: 5, name: '개미', radius: 44, rgb: '185, 228, 90', stroke: 'rgba(116, 179, 68, 0.55)', emoji: '🐜', score: 64, weight: 0 },
        { level: 6, name: '돼지', radius: 56, rgb: '255, 165, 155', stroke: 'rgba(242, 132, 130, 0.55)', emoji: '🐷', score: 128, weight: 0 },
        { level: 7, name: '고양이', radius: 66, rgb: '255, 209, 102', stroke: 'rgba(244, 162, 97, 0.55)', emoji: '🐈', score: 256, weight: 0 },
        { level: 8, name: '호랑이', radius: 74, rgb: '128, 237, 153', stroke: 'rgba(56, 176, 0, 0.55)', emoji: '🐯', score: 512, weight: 0 },
        { level: 9, name: '용', radius: 84, rgb: '43, 147, 72', stroke: 'rgba(0, 127, 95, 0.55)', emoji: '🐉', score: 1024, weight: 0 }
    ]
};

// 이모지를 투명 캔버스에 1번만 미리 그려두고(캐싱) 초고속 복사하는 함수
function createAnimalEmojiDrawer(emoji) {
    const cacheSize = 180;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = cacheSize;
    offCanvas.height = cacheSize;
    const offCtx = offCanvas.getContext('2d');

    offCtx.font = `${Math.floor(cacheSize * 0.72)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    offCtx.fillText(emoji, cacheSize / 2, cacheSize / 2 + 4);

    return function(c, cx, cy, s, t) {
        const drawSize = s * 0.92;
        c.drawImage(offCanvas, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
    };
}

// 단계별 그리기 함수 연결 배열
ANIMAL_THEME.stageDrawers = ANIMAL_THEME.stages.map(stage => createAnimalEmojiDrawer(stage.emoji));
window.GAME_THEMES.animal = ANIMAL_THEME;
