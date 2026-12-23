import type { FactionId, SorcererId } from '../data/types.ts';
import {
  SHOULDERS, blush, brow, brows, closedEye, dots, eye, eyes, flat, head, line, mouth, nose, seeded, shape,
  type Tone,
} from './parts.ts';

/** 12 位原創術師的立繪，全部用程式畫，沒有外部素材。 */

const INK: Record<FactionId, string> = { kosen: '#10241f', mahoraga: '#131a2a', sukuna: '#1d0b0a' };
const CUT: Record<FactionId, string> = { kosen: '#eef3e8', mahoraga: '#ffffff', sukuna: '#fff1e6' };

function tone(faction: FactionId, skin: string, shade: string): Tone {
  return { skin, shade, ink: INK[faction] };
}

const kosenTone = {
  shiho: tone('kosen', '#f8dfca', '#e3b59c'),
  haruomi: tone('kosen', '#edc6a4', '#cf9a78'),
  mio: tone('kosen', '#fbe3d2', '#e8b9a6'),
  sennosuke: tone('kosen', '#d9a883', '#b57f5e'),
};
const mahoTone = {
  saku: tone('mahoraga', '#f1d7c8', '#c9a5a0'),
  teppei: tone('mahoraga', '#b98260', '#8f5c45'),
  setsu: tone('mahoraga', '#f3dccd', '#d2ab9f'),
  toru: tone('mahoraga', '#f7e6dd', '#cdb3bd'),
};
const sukuTone = {
  toki: tone('sukuna', '#f9dcc6', '#dd9f87'),
  go: tone('sukuna', '#c98f68', '#9f6245'),
  sou: tone('sukuna', '#f6e3d3', '#d9a992'),
  tomori: tone('sukuna', '#fae5d6', '#e2ab94'),
};

const FRINGE = 'M186 330 C176 210 226 146 300 144 C374 146 424 210 414 330 L388 300 C340 316 260 316 212 300Z';

/** 這個記號之後的東西畫在貼紙描邊外面（雨、火花、計數線這類細線） */
const LOOSE = '<!--loose-->';

const ART: Record<SorcererId, () => string> = {
  shiho() {
    const T = kosenTone.shiho;
    const hair = '#23504a';
    const light = '#3d7a6e';
    const plane = (x: number, y: number, r: number, s: number) =>
      `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${shape('M0 0 L92 -30 L34 26Z', '#fdfdf5', T.ink, 4)}${shape('M92 -30 L34 26 L30 50Z', '#cfdccf', T.ink, 4)}${shape('M0 0 L92 -30 L22 12 L18 38Z', '#fdfdf5', T.ink, 4)}${line('M30 -4 q8 -9 12 0 q-3 8 -10 7', '#d8472f', 4)}</g>`;
    return `
      ${shape('M172 330 C150 176 232 116 300 116 C368 116 450 176 428 330 C434 400 436 452 416 494 C384 514 346 500 334 480 L266 480 C254 500 216 514 184 494 C164 452 166 400 172 330Z', hair, T.ink)}
      ${shape(SHOULDERS, '#2f3f6b', T.ink)}
      ${flat('M388 584 C496 622 530 690 534 810 L400 810 C410 720 402 640 372 578Z', '#22305a')}
      ${shape('M222 580 L300 690 L378 580 L346 548 Q300 596 254 548Z', '#fdfdf5', T.ink)}
      ${head(T, 'soft', FRINGE)}
      ${shape('M300 668 L252 640 L246 700 L300 682 L354 700 L348 640Z', '#e0a92e', T.ink)}
      ${line('M300 684 L282 760 M300 684 L320 760', '#e0a92e', 13)}
      ${eyes(T, { iris: '#3d7a6e', open: 21, tilt: 0 })}
      ${brows(hair, { y: 304, w: 7 })}${nose(T)}${mouth(T, 'smile')}${blush('#ef9a86')}
      <g fill="#fff" fill-opacity=".18" stroke="${T.ink}" stroke-width="6"><circle cx="249" cy="354" r="42"/><circle cx="351" cy="354" r="42"/></g>
      ${line('M291 350 Q300 342 309 350 M207 346 L192 338 M393 346 L408 338', T.ink, 6)}
      ${line('M222 338 L236 322', '#fff', 5)}${line('M324 338 L338 322', '#fff', 5)}
      ${shape('M182 336 C172 206 224 134 300 132 C376 134 428 206 418 336 C412 380 418 424 410 462 C392 458 384 430 388 396 L390 312 C370 322 344 326 330 306 C318 326 276 328 262 306 C250 326 226 322 210 312 L212 396 C216 430 208 458 190 462 C182 424 188 380 182 336Z', hair, T.ink)}
      ${flat('M214 232 C232 176 270 160 306 160 C276 178 246 200 232 246 C226 262 210 256 214 232Z', light)}
      ${flat('M330 164 C362 172 384 196 392 230 C378 210 356 192 330 186Z', light)}
      ${plane(356, 222, -12, 0.62)}
      ${plane(28, 330, -24, 1.1)}${plane(442, 150, -34, 1.25)}${plane(462, 470, 8, 0.9)}`;
  },

  haruomi() {
    const T = kosenTone.haruomi;
    const hair = '#b9875a';
    return `
      <g transform="rotate(10 470 300)">
        ${line('M470 60 L470 128', '#d8472f', 16)}
        ${shape('M390 330 C400 300 396 150 470 126 C544 150 540 300 550 330Z', '#c79a3c', T.ink, 6)}
        ${shape('M376 330 H564 V360 H376Z', '#a87c28', T.ink, 6)}
        ${line('M408 268 H532 M414 232 H526', T.ink, 4)}
        ${flat('M424 300 C426 230 430 180 462 146 C444 190 442 250 442 300Z', '#efd07c')}
        <circle cx="470" cy="378" r="17" fill="#a87c28" stroke="${T.ink}" stroke-width="6"/>
      </g>
      ${shape('M196 330 C160 250 190 150 300 140 C410 150 440 250 404 330 L396 420 L204 420Z', '#8d6240', T.ink)}
      ${shape(SHOULDERS, '#1f2f52', T.ink)}
      ${line('M300 660 V806', T.ink, 5)}
      ${[690, 740, 790].map((y) => `<circle cx="318" cy="${y}" r="8" fill="#e0a92e" stroke="${T.ink}" stroke-width="4"/>`).join('')}
      ${head(T, 'sharp', FRINGE)}
      ${eyes(T, { iris: '#7a5a34', open: 18, tilt: 6, lid: 0.55, lash: 8 })}
      ${brows('#8d6240', { y: 300, tilt: -6, w: 10 })}${nose(T)}${mouth(T, 'calm')}
      ${line('M236 384 q12 7 24 3 M340 387 q12 4 24 -3', T.shade, 4)}
      ${shape('M186 344 C160 268 176 176 236 140 C224 128 226 110 238 96 C254 116 276 120 298 118 C330 104 352 110 372 98 C374 120 372 132 366 140 C426 172 442 258 414 344 C404 324 402 304 392 284 C392 306 384 316 372 322 C370 296 362 280 350 266 C342 296 322 316 296 324 C304 300 302 284 296 270 C282 298 258 312 232 314 C240 300 242 288 240 276 C222 296 204 316 186 344Z', hair, T.ink)}
      ${flat('M222 230 C232 190 262 166 300 160 C278 182 262 206 256 236 C244 250 226 254 222 230Z', '#dcb083')}
      ${shape('M168 540 C176 486 226 470 300 482 C374 470 424 486 432 540 C442 600 390 628 300 628 C210 628 158 600 168 540Z', '#d8472f', T.ink, 6)}
      ${line('M186 556 C240 530 340 528 416 550 M192 590 C250 566 330 570 392 592', '#9d2c1c', 6)}
      ${shape('M196 600 C186 660 190 716 176 770 L250 782 C262 726 262 668 268 622Z', '#d8472f', T.ink, 6)}
      ${line('M184 742 L252 754 M182 758 L250 770', '#fdfdf5', 6)}
      ${LOOSE}<g transform="translate(96 230)">${line('M0 0 h26 l-26 30 h28', '#eef3e8', 6)}${line('M-46 -50 h18 l-18 22 h20', '#eef3e8', 5)}</g>`;
  },

  mio() {
    const T = kosenTone.mio;
    const coat = '#f0c02f';
    const coatDark = '#c8921a';
    const rain = seeded(7);
    const drops = Array.from({ length: 26 }, () => {
      const x = rain() * 600;
      const y = rain() * 520;
      return y > 60 && Math.abs(x - 300) < 285 - (y < 260 ? 0 : 60) ? '' : line(`M${x.toFixed(0)} ${y.toFixed(0)} l-9 34`, '#cfe4dc', 4);
    }).join('');
    return `
      ${line('M446 800 L402 96', '#6a4a2c', 12)}
      ${shape('M36 300 C70 120 220 40 372 66 C500 90 584 190 580 316 C548 280 510 276 478 306 C446 262 400 254 362 290 C322 248 268 246 232 284 C196 246 150 250 122 288 C96 268 62 272 36 300Z', '#3f7f9c', T.ink, 6)}
      ${line('M372 66 C300 110 250 180 232 284 M372 66 C366 130 360 200 362 290 M372 66 C426 130 464 210 478 306 M372 66 C260 90 160 170 122 288', T.ink, 4)}
      ${flat('M66 262 C104 150 220 74 340 78 C230 104 150 170 122 262 C100 250 82 252 66 262Z', '#79b2c6', 'opacity=".75"')}
      ${shape('M148 350 C130 196 204 128 300 126 C396 128 470 196 452 350 C462 440 446 520 414 570 L186 570 C154 520 138 440 148 350Z', coat, T.ink, 6)}
      ${shape('M178 356 C164 226 226 160 300 158 C374 160 436 226 422 356 C428 430 414 490 388 530 L212 530 C186 490 172 430 178 356Z', '#5b3c12', T.ink)}
      ${shape(SHOULDERS, coat, T.ink, 6)}
      ${flat('M396 588 C500 626 530 690 534 810 L430 810 C440 720 430 640 396 588Z', coatDark)}
      ${line('M300 610 V810', T.ink, 5)}
      ${[660, 730].map((y) => `${line(`M276 ${y} H324`, T.ink, 10)}`).join('')}
      ${head(T, 'soft', FRINGE)}
      ${eyes(T, { iris: '#2f6f9a', open: 24, tilt: 2 })}
      ${brows('#22355e', { y: 298, tilt: 3, w: 7 })}${nose(T)}${mouth(T, 'open')}${blush('#f29a90')}
      ${shape('M190 372 C182 240 226 172 300 170 C374 172 418 240 410 372 C404 420 408 452 400 480 C384 462 380 420 386 380 C386 350 380 326 372 304 C360 318 346 322 334 320 C340 306 340 294 336 282 C318 308 280 324 240 322 C250 310 252 300 250 290 C228 312 216 342 214 380 C220 420 216 462 200 480 C192 452 196 420 190 372Z', '#2b4478', T.ink)}
      ${flat('M226 262 C240 218 270 200 306 196 C280 214 262 236 254 268 C244 284 226 284 226 262Z', '#5677b4')}
      ${shape('M186 570 C220 546 250 560 300 606 C350 560 380 546 414 570 C400 610 350 640 300 640 C250 640 200 610 186 570Z', coat, T.ink, 6)}
      <circle cx="300" cy="622" r="11" fill="#fdfdf5" stroke="${T.ink}" stroke-width="4"/>
      ${LOOSE}${drops}`;
  },

  sennosuke() {
    const T = kosenTone.sennosuke;
    const grey = '#d5d9d0';
    const leaf = (x: number, y: number, r: number, c: string) =>
      `<g transform="translate(${x} ${y}) rotate(${r})">${shape('M0 0 C14 -26 44 -26 62 0 C44 24 14 24 0 0Z', c, T.ink, 4)}${line('M0 0 H50', T.ink, 3)}</g>`;
    return `
      <g transform="rotate(28 470 420)">
        ${shape('M456 40 H474 V640 H456Z', '#a9793f', T.ink)}
        ${shape('M428 30 H502 L528 -130 C500 -112 486 -134 466 -118 C446 -136 424 -112 402 -130Z', '#d9a74c', T.ink)}
        ${line('M432 6 H498 M446 -8 L432 -104 M466 -8 V-104 M486 -8 L502 -104', '#8b5e22', 5)}
      </g>
      ${shape('M190 330 C176 250 206 190 300 186 C394 190 424 250 410 330 L402 400 L198 400Z', grey, T.ink)}
      ${shape(SHOULDERS, '#5c7a86', T.ink)}
      ${flat('M388 584 C496 622 530 690 534 810 L410 810 C420 720 408 640 388 584Z', '#456068')}
      ${shape('M120 700 H214 V782 H120Z', '#5c7a86', T.ink)}${line('M120 722 H214', T.ink, 4)}
      ${head(T, 'broad')}
      ${closedEye(-1, T, 18)}${closedEye(1, T, 18)}
      ${brows(grey, { y: 304, tilt: 2, w: 17 })}
      ${line('M206 356 l-10 -6 M208 368 l-12 2 M394 356 l10 -6 M392 368 l12 2', T.shade, 4)}
      ${line('M246 276 Q300 266 354 276 M258 258 Q300 250 342 258', T.shade, 4)}
      ${nose(T)}
      ${shape('M300 412 C276 404 246 416 226 446 C254 448 280 446 300 434 C320 446 346 448 374 446 C354 416 324 404 300 412Z', grey, T.ink)}
      ${line('M284 456 Q300 464 316 456', T.ink)}
      ${shape('M284 474 C292 500 308 500 316 474 C318 516 308 536 300 540 C292 536 282 516 284 474Z', grey, T.ink)}
      ${shape('M178 256 C176 150 232 112 300 112 C368 112 424 150 422 256 C380 236 220 236 178 256Z', '#3d5a50', T.ink)}
      ${shape('M172 262 C220 230 380 230 428 262 C440 276 436 288 424 286 C380 262 220 262 176 286 C164 288 160 276 172 262Z', '#2c443c', T.ink)}
      ${flat('M206 214 C214 160 256 136 300 134 C262 154 238 182 232 218Z', '#5f8274')}
      ${shape('M200 566 C240 622 360 622 400 566 L426 586 C400 660 340 676 300 676 C260 676 200 660 174 586Z', '#fdfdf5', T.ink)}
      ${shape('M252 660 L236 790 L300 796 L306 672Z', '#fdfdf5', T.ink)}
      ${line('M240 764 L302 770 M238 776 L301 782', '#3f7f9c', 5)}
      ${leaf(54, 300, -30, '#d8472f')}${leaf(96, 470, 24, '#e0a92e')}${leaf(470, 640, -60, '#d8472f')}`;
  },

  saku() {
    const T = mahoTone.saku;
    const white = '#eef2f8';
    const blue = '#2440d8';
    const tally = (x: number, y: number, s: number) =>
      `<g transform="translate(${x} ${y}) scale(${s})">${line('M0 0 V44 M14 0 V44 M28 0 V44 M42 0 V44 M-8 36 L50 8', T.ink, 5)}</g>`;
    return `
      ${shape('M206 336 C186 230 220 170 300 164 C380 170 414 230 394 336 L390 410 L210 410Z', '#2a3146', T.ink)}
      ${shape(SHOULDERS, '#e4e9f0', T.ink)}
      ${flat('M388 584 C496 622 530 690 534 810 L380 810 C400 720 400 640 388 584Z', '#b4bfcd')}
      ${shape('M226 578 L300 810 L374 578 L346 548 Q300 600 254 548Z', '#20283c', T.ink)}
      ${head(T, 'sharp')}
      ${eyes(T, { iris: blue, open: 19, tilt: -9 })}
      ${brows('#2a3146', { y: 304, tilt: 7, w: 9 })}${nose(T)}${mouth(T, 'smirk')}
      ${shape('M262 380 L338 368 L341 388 L265 400Z', '#fdfdfb', T.ink, 4)}${line('M290 380 v8 M312 377 v8', T.shade, 3)}
      ${shape('M206 334 C198 276 206 226 236 204 L250 284 C232 294 218 310 206 334Z', '#3a435c', T.ink)}
      ${shape('M232 214 C262 96 380 70 470 122 C450 124 440 130 434 140 C466 160 476 196 470 236 C458 218 444 210 430 210 C440 262 430 306 402 350 C400 306 386 276 356 256 C322 276 282 284 246 278Z', white, T.ink, 6)}
      ${flat('M250 196 C284 122 356 98 420 116 C352 130 304 162 284 214 L280 276 C268 278 258 278 248 276Z', blue)}
      ${flat('M330 214 C360 186 396 178 428 190 C434 206 434 222 432 238 C410 218 372 212 344 240 C334 246 326 232 330 214Z', blue)}
      ${line('M222 236 l16 48 M214 256 l12 40', '#6d7a98', 4)}
      ${shape('M186 566 C220 540 262 560 300 620 C338 560 380 540 414 566 C400 640 350 700 300 740 C250 700 200 640 186 566Z', blue, T.ink, 6)}
      ${line('M232 596 v40 M248 604 v44 M264 616 v46 M222 640 L276 616 M344 610 v46 M360 602 v40', '#fff', 5)}
      ${LOOSE}${[120, 190, 260, 330].map((y) => tally(44, y, 1)).join('')}${[430, 500].map((y) => tally(500, y, 1)).join('')}`;
  },

  teppei() {
    const T = mahoTone.teppei;
    const gold = '#e3b23c';
    const sparks = seeded(21);
    const spark = Array.from({ length: 16 }, () => {
      const a = sparks() * 1.5 - 0.5;
      const d = 40 + sparks() * 130;
      const x = 520 - Math.cos(a) * d;
      const y = 610 - Math.sin(a) * d - 40;
      return line(`M${x.toFixed(0)} ${y.toFixed(0)} l${(-Math.cos(a) * 16).toFixed(0)} ${(-Math.sin(a) * 16).toFixed(0)}`, gold, 5);
    }).join('');
    return `
      ${shape('M194 330 C180 240 206 180 300 176 C394 180 420 240 406 330 L402 396 L198 396Z', '#1f2230', T.ink)}
      ${shape(SHOULDERS, '#3c4a63', T.ink)}
      ${flat('M388 584 C496 622 530 690 534 810 L430 810 C436 720 420 640 388 584Z', '#2a3549')}
      ${shape('M196 604 L186 810 L414 810 L404 604 C380 650 220 650 196 604Z', '#8a5a3a', T.ink)}
      ${line('M196 604 L214 572 M404 604 L386 572', '#6a4026', 16)}
      ${line('M210 700 H390', T.ink, 4)}
      ${head(T, 'broad')}
      ${flat('M214 420 C230 470 262 496 300 498 C338 496 370 470 386 420 C372 440 350 448 334 444 C318 420 282 420 266 444 C250 448 228 440 214 420Z', '#1f2230', 'opacity=".32"')}
      ${eyes(T, { iris: '#c98a2b', open: 18, tilt: 0 })}
      ${brows('#1f2230', { y: 304, tilt: 3, w: 16 })}${nose(T)}${mouth(T, 'grin')}
      ${shape('M194 318 C190 286 200 268 220 262 L380 262 C400 268 410 286 406 318 C390 292 360 286 300 286 C240 286 210 292 194 318Z', '#1f2230', T.ink)}
      ${shape('M168 262 C160 130 214 60 300 58 C386 60 440 130 432 262 C390 282 210 282 168 262Z', '#c3ccd6', T.ink, 6)}
      ${flat('M344 66 C404 88 436 160 430 256 C410 266 386 270 360 272 C380 200 376 126 344 66Z', '#8f9dad')}
      ${shape('M214 142 H386 V206 H214Z', '#152b52', T.ink, 6)}
      ${flat('M224 152 H300 L268 196 H224Z', '#4f82d8')}
      ${line('M188 236 L236 224 L226 250 L262 268 M236 224 L262 212 M330 62 L342 96 L326 118 L340 140', gold, 7)}
      ${shape('M156 246 C146 246 146 292 160 292 H182 V246Z M444 246 C454 246 454 292 440 292 H418 V246Z', '#5b6777', T.ink)}
      ${line('M92 806 L128 742 L112 716 L142 672 L132 650', gold, 8)}
      ${line('M128 742 L160 752', gold, 6)}
      ${LOOSE}${spark}
      <circle cx="528" cy="606" r="22" fill="#fff" stroke="${gold}" stroke-width="8"/>`;
  },

  setsu() {
    const T = mahoTone.setsu;
    const white = '#f6f8fb';
    const blue = '#2440d8';
    const rings = (y: number, n: number, r: number, c: string) =>
      Array.from({ length: n }, (_, i) => {
        const p = (i + 0.5) / n;
        const x = 300 + (p - 0.5) * (y - 380) * 1.36;
        const drop = Math.cos((p - 0.5) * Math.PI) * 34;
        return `<circle cx="${x.toFixed(0)}" cy="${(y + drop).toFixed(0)}" r="${r}" fill="none" stroke="${c}" stroke-width="8"/>`;
      }).join('');
    return `
      <g transform="translate(300 128)">
        ${line('M-150 62 L150 -56 M-150 -34 L150 70', T.ink, 14)}${line('M-150 62 L150 -56 M-150 -34 L150 70', '#aeb9c8', 6)}
        <circle cx="158" cy="-60" r="19" fill="none" stroke="${blue}" stroke-width="10"/><circle cx="-158" cy="-38" r="19" fill="none" stroke="${blue}" stroke-width="10"/>
        ${shape('M-98 6 C-104 -70 -44 -98 0 -98 C44 -98 104 -70 98 6 C94 62 44 84 0 84 C-44 84 -94 62 -98 6Z', white, T.ink, 6)}
        ${line('M-70 10 C-66 -46 -20 -68 22 -64 M-44 28 C-36 -16 0 -36 44 -28 M-8 44 C6 14 36 2 72 10', '#aeb9c8', 6)}
      </g>
      ${shape('M186 350 C166 240 212 178 300 176 C388 178 434 240 414 350 L404 420 L196 420Z', white, T.ink)}
      ${shape(SHOULDERS, '#38425c', T.ink)}
      ${head(T, 'soft')}
      ${closedEye(-1, T, 20)}${closedEye(1, T, 20)}
      ${brows('#b7c0cd', { y: 312, tilt: 4, w: 9 })}${nose(T)}${mouth(T, 'smile')}${blush('#e99a96')}
      ${line('M204 362 l-8 -8 M206 374 l-10 0 M396 362 l8 -8 M394 374 l10 0 M258 420 q-6 16 2 30 M342 420 q6 16 -2 30', T.shade, 4)}
      ${shape('M190 356 C178 250 226 190 300 188 C374 190 422 250 410 356 C396 296 356 256 304 240 C250 254 206 296 190 356Z', white, T.ink)}
      ${line('M300 196 C262 214 226 252 210 300 M306 196 C344 212 376 250 392 298 M286 200 C256 210 226 232 208 266', '#aeb9c8', 5)}
      ${shape('M40 812 C70 676 150 604 238 566 C262 590 338 590 362 566 C450 604 530 676 560 812Z', '#dfe5ee', T.ink, 6)}
      <clipPath id="shawl"><path d="M40 812 C70 676 150 604 238 566 C262 590 338 590 362 566 C450 604 530 676 560 812Z"/></clipPath>
      <g clip-path="url(#shawl)">${rings(592, 6, 19, blue)}${rings(652, 9, 20, '#38425c')}${rings(712, 11, 21, blue)}${rings(772, 13, 22, '#38425c')}</g>
      <circle cx="300" cy="606" r="22" fill="#e3b23c" stroke="${T.ink}" stroke-width="6"/>
      <g transform="translate(66 520)">${shape('M0 0 H92 L82 66 H10Z', '#7fa3a0', T.ink)}</g>
      ${LOOSE}${line('M90 502 q-12 -18 0 -36 q12 -18 0 -36 M124 502 q-12 -18 0 -36 q12 -18 0 -36', '#5d6b84', 5)}`;
  },

  toru() {
    const T = mahoTone.toru;
    const mint = '#a9d6cf';
    const wing = (m: number) => `
      <g transform="translate(300 420) scale(${m} 1)">
        <path d="M40 60 C120 -150 220 -250 286 -238 C300 -100 270 130 210 372 C130 330 60 220 40 60Z" fill="#e6f3f6" fill-opacity=".82" stroke="${T.ink}" stroke-width="6" stroke-linejoin="round"/>
        ${line('M46 80 C130 -60 210 -170 286 -238 M52 120 C140 30 220 -60 284 -130 M70 180 C150 110 220 50 272 0 M100 240 C160 200 220 160 254 120 M140 296 C170 280 210 250 232 230', '#6f93b8', 5)}
        ${line('M150 -72 L176 66 M208 -142 L228 30 M130 70 L160 190', '#6f93b8', 4)}
      </g>`;
    return `
      ${wing(-1)}${wing(1)}
      ${shape('M190 340 C166 226 210 146 300 142 C390 146 434 226 410 340 C414 392 408 430 392 456 L208 456 C192 430 186 392 190 340Z', '#7fb5b2', T.ink)}
      ${shape(SHOULDERS, '#2a3350', T.ink)}
      ${flat('M388 584 C496 622 530 690 534 810 L420 810 C426 720 414 640 388 584Z', '#1b2238')}
      ${shape('M236 572 L300 660 L364 572 L346 548 Q300 594 254 548Z', '#fdfdfb', T.ink)}
      ${line('M300 660 V808', '#6f93b8', 5)}
      ${head(T, 'soft', FRINGE)}
      ${eyes(T, { iris: '#4f9a9a', open: 22, tilt: -1 })}
      ${brows('#5e9492', { y: 302, tilt: -2, w: 7 })}${nose(T)}${mouth(T, 'calm')}${blush('#f0a8a8')}
      ${line('M352 268 L366 288 L356 302 L370 322', T.shade, 4)}
      ${shape('M184 368 C164 232 216 134 300 130 C384 134 436 232 416 368 C408 344 398 326 388 316 C384 296 376 278 364 264 C352 292 332 308 306 312 C314 298 314 286 310 274 C290 304 258 318 226 316 C206 328 192 346 184 368Z', mint, T.ink)}
      ${flat('M220 252 C234 194 270 168 312 162 C284 184 262 212 254 252 C246 274 220 278 220 252Z', '#dbf1ec')}
      ${line('M300 130 C296 104 276 88 252 92 M300 130 C308 100 332 92 352 100', T.ink, 6)}
      <g>
        ${shape('M418 640 C400 560 440 510 498 516 C560 524 580 596 562 668 C548 726 508 760 470 752 C438 744 424 700 418 640Z', '#c9a25c', T.ink, 6)}
        ${line('M496 518 C486 560 498 590 484 626 C474 660 488 700 474 750 M430 610 C456 600 470 604 484 612 M428 660 C450 650 466 654 480 664 M498 596 C520 590 546 594 568 606 M492 660 C516 652 540 658 560 672', T.ink, 4)}
        ${flat('M440 566 C452 540 470 530 486 530 C470 552 462 574 460 594 C448 600 436 590 440 566Z', '#edd198')}
      </g>`;
  },

  toki() {
    const T = sukuTone.toki;
    const hair = '#e23a1e';
    return `
      ${shape('M176 330 C156 196 222 122 300 120 C388 122 446 196 430 340 C448 430 452 520 420 616 C404 584 392 560 372 540 L236 500 C214 490 196 470 186 440 C178 404 174 366 176 330Z', '#9c1c10', T.ink)}
      ${shape(SHOULDERS, '#241213', T.ink)}
      ${shape('M206 590 C196 540 214 500 246 488 C280 540 320 540 354 488 C386 500 404 540 394 590 C350 640 250 640 206 590Z', '#3a1c1c', T.ink)}
      ${head(T, 'sharp', FRINGE)}
      ${shape('M206 594 C196 546 214 510 238 502 L300 618 L362 502 C386 510 404 546 394 594 L300 720Z', '#241213', T.ink)}
      ${line('M238 502 L300 618 L362 502', '#fff1e6', 5)}
      ${eyes(T, { iris: '#c4200f', open: 18, tilt: -12, lash: 11 })}
      ${brows('#7d170d', { y: 302, tilt: 6, w: 8 })}${nose(T)}${mouth(T, 'smirk')}
      <circle cx="338" cy="446" r="4" fill="${T.ink}"/>
      ${shape('M180 376 C160 226 216 126 306 122 C396 126 450 216 432 372 C446 430 448 486 428 552 C404 510 392 452 394 392 C392 336 370 284 326 248 C300 292 248 324 204 330 C194 344 186 358 180 376Z', hair, T.ink, 6)}
      ${flat('M214 262 C230 196 272 164 320 158 C286 184 260 218 246 262 C236 286 208 290 214 262Z', '#ff7a52')}
      ${flat('M376 196 C404 226 416 272 414 330 C406 284 392 246 366 220Z', '#ff7a52')}
      ${line('M194 394 V416', T.ink, 4)}${shape('M194 414 L206 436 L194 462 L182 436Z', '#fff1e6', T.ink, 4)}
      <g transform="translate(300 706) rotate(-24)">
        ${shape('M-20 -12 L300 -34 L316 -20 L-16 14Z', '#eadfd6', T.ink, 5)}
        ${shape('M-20 12 L296 44 L308 26 L-12 -14Z', '#bfb0a6', T.ink, 5)}
        <circle r="13" fill="#241213" stroke="#fff1e6" stroke-width="5"/>
        <g fill="none" stroke="${T.ink}" stroke-width="30"><ellipse cx="-92" cy="-48" rx="58" ry="32" transform="rotate(22 -92 -48)"/><ellipse cx="-92" cy="48" rx="58" ry="32" transform="rotate(-22 -92 48)"/></g>
        <g fill="none" stroke="${hair}" stroke-width="18"><ellipse cx="-92" cy="-48" rx="58" ry="32" transform="rotate(22 -92 -48)"/><ellipse cx="-92" cy="48" rx="58" ry="32" transform="rotate(-22 -92 48)"/></g>
      </g>
      ${LOOSE}${[[70, 150, 12], [96, 232, -30], [500, 120, 40], [528, 230, -12]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${flat('M0 0 L34 10 L22 40 L-8 26Z', T.ink)}</g>`).join('')}`;
  },

  go() {
    const T = sukuTone.go;
    const beard = '#24110f';
    return `
      <g transform="rotate(-20 110 420)">
        ${shape('M92 430 H128 V760 H92Z', '#6a3a22', T.ink, 6)}
        ${shape('M58 120 H196 V436 H92 C66 400 56 260 58 120Z', '#e6ddd4', T.ink, 6)}
        ${flat('M58 120 H92 C88 260 96 380 112 430 H92 C66 400 56 260 58 120Z', '#ffffff')}
        <circle cx="168" cy="152" r="13" fill="#c4200f" stroke="${T.ink}" stroke-width="5"/>
      </g>
      ${shape('M36 812 C40 672 88 604 204 572 C236 562 250 548 256 530 Q300 580 344 530 C350 548 364 562 396 572 C512 604 560 672 564 812Z', '#fff1e6', T.ink, 6)}
      ${flat('M396 572 C512 604 560 672 564 812 L452 812 C460 720 440 630 396 572Z', '#dcbfae')}
      ${shape('M190 640 L176 812 H424 L410 640Z', '#1f3a52', T.ink, 6)}
      ${line('M190 640 L228 566 M410 640 L372 566', '#1f3a52', 18)}
      ${shape('M190 300 C186 190 226 120 300 118 C374 120 414 190 410 300Z', T.skin, T.ink)}
      ${head(T, 'broad')}
      ${flat('M196 296 C194 196 232 128 300 124 C330 126 354 138 372 158 C330 150 246 176 236 296Z', '#e0ad88', 'opacity=".8"')}
      ${eyes(T, { iris: '#7a4a22', open: 17, tilt: 2 })}
      ${brows(beard, { y: 300, tilt: -8, w: 20 })}${nose(T)}
      ${line('M224 392 q14 8 28 2 M348 394 q14 6 28 -2', T.shade, 5)}
      ${shape('M190 384 C200 412 222 424 250 420 C268 404 332 404 350 420 C378 424 400 412 410 384 C416 460 384 520 346 540 L330 640 C326 672 316 694 300 706 C284 694 274 672 270 640 L254 540 C216 520 184 460 190 384Z', beard, T.ink)}
      ${line('M276 446 Q300 460 324 446', T.skin, 7)}
      ${line('M258 548 Q300 566 342 548 M264 586 Q300 604 336 586 M270 622 Q300 640 330 622', '#6b3a30', 6)}
      ${shape('M268 654 H332 V676 H268Z', '#c4200f', T.ink)}
      ${shape('M182 252 C230 224 370 224 418 252 L420 288 C370 258 230 258 180 288Z', '#fff1e6', T.ink)}
      ${line('M206 252 l14 22 M240 242 l12 22 M276 238 l10 22 M314 238 l8 22 M350 242 l6 22 M384 250 l6 20', '#c4200f', 5)}
      ${shape('M408 250 C436 226 460 230 470 250 C452 254 440 262 430 274 C446 280 456 292 458 310 C434 308 416 296 406 278Z', '#fff1e6', T.ink)}
      ${[[492, 520], [520, 470], [474, 452]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="36" fill="#f4cf4e" stroke="${T.ink}" stroke-width="5"/><circle r="25" fill="none" stroke="#fff6d2" stroke-width="5"/></g>`).join('')}`;
  },

  sou() {
    const T = sukuTone.sou;
    return `
      ${shape('M176 336 C150 210 214 130 300 128 L300 520 L196 520 C176 460 172 390 176 336Z', '#1d0b0a', '#1d0b0a')}
      ${shape('M424 336 C450 210 386 130 300 128 L300 520 L404 520 C424 460 428 390 424 336Z', '#fff1e6', T.ink)}
      ${shape(SHOULDERS, '#fff1e6', T.ink)}
      <clipPath id="halfL"><path d="M0 0 H300 V820 H0Z"/></clipPath>
      <g clip-path="url(#halfL)">${shape(SHOULDERS, '#1d0b0a', T.ink)}${line('M120 680 C170 650 220 640 270 650 M110 740 C170 706 230 700 290 712', '#c4200f', 7)}</g>
      ${line('M330 660 C380 640 430 650 480 680 M320 716 C380 700 440 706 492 740', '#c4200f', 7)}
      ${shape('M224 580 L300 706 L376 580 L346 546 Q300 594 254 546Z', '#c4200f', T.ink)}
      ${head(T, 'soft', FRINGE)}
      <g clip-path="url(#face)"><path d="M300 180 H430 V500 H300Z" fill="#fff" opacity=".42"/><path d="M380 180 H430 V500 H330 C374 440 392 380 380 300Z" fill="${T.shade}" opacity=".5"/></g>
      ${closedEye(-1, T, 22)}
      ${brow(-1, '#1d0b0a', { y: 300, tilt: 8, w: 9 })}
      ${eye(1, T, { iris: '#c4200f', open: 20, tilt: -7 })}
      ${brow(1, '#8b6f66', { y: 304, tilt: 5, w: 9 })}
      ${nose(T)}
      ${shape('M262 424 Q284 434 300 432 L300 460 Q270 460 262 424Z', '#fdfdf8', T.ink)}${line('M300 438 Q316 440 332 436', T.ink)}
      ${line('M300 206 V372 M300 414 V478', '#c4200f', 4)}
      ${shape('M182 372 C160 226 214 124 300 122 L300 250 C284 292 246 318 214 322 C198 334 188 350 182 372Z', '#1d0b0a', '#1d0b0a')}
      ${shape('M418 372 C440 226 386 124 300 122 L300 250 C316 292 354 318 386 322 C402 334 412 350 418 372Z', '#fff1e6', T.ink)}
      ${flat('M216 256 C226 200 252 172 284 160 C262 188 250 220 248 258 C240 276 216 278 216 256Z', '#5a2f2b')}
      ${line('M330 160 C358 178 376 210 382 258 M318 190 C340 206 354 230 358 262', '#d9b7a6', 5)}
      ${shape('M286 92 H314 V132 H286Z', '#c4200f', T.ink)}
      <g transform="translate(470 760) rotate(-14)">
        ${shape('M0 0 L-190 -96 A212 212 0 0 1 66 -202Z', '#fff1e6', T.ink, 6)}
        ${line('M0 0 L-150 -150 M0 0 L-96 -189 M0 0 L-34 -209 M0 0 L30 -210', T.ink, 4)}
        <path d="M-152 -77 A170 170 0 0 1 53 -162" fill="none" stroke="#c4200f" stroke-width="20"/>
      </g>`;
  },

  tomori() {
    const T = sukuTone.tomori;
    const hair = '#2a1215';
    const flame = (x: number, y: number, s: number) =>
      `<g transform="translate(${x} ${y}) scale(${s})">${flat('M0 0 C-34 -20 -30 -58 -6 -92 C-4 -72 8 -66 14 -76 C34 -46 34 -16 0 0Z', '#ffb02e')}${flat('M0 -4 C-16 -16 -14 -34 0 -54 C14 -36 16 -16 0 -4Z', '#fff3c4')}</g>`;
    return `
      <defs><linearGradient id="ember" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="${hair}"/><stop offset=".78" stop-color="#b3260f"/><stop offset="1" stop-color="#ffb02e"/></linearGradient></defs>
      ${shape('M172 330 C150 190 220 122 300 120 C380 122 450 190 428 330 C440 470 470 610 486 770 C450 742 430 750 410 772 L190 772 C170 750 150 742 114 770 C130 610 160 470 172 330Z', 'url(#ember)', T.ink, 6)}
      ${shape('M96 812 C104 700 136 636 214 594 C240 580 252 562 258 540 Q300 590 342 540 C348 562 360 580 386 594 C464 636 496 700 504 812Z', '#fff1e6', T.ink)}
      ${shape('M226 584 L322 812 H410 L292 640 L254 548Z', '#c4200f', T.ink)}
      ${shape('M374 584 L262 812 H180 L318 632 L346 548Z', '#e0452c', T.ink)}
      ${head(T, 'soft', FRINGE)}
      ${eyes(T, { iris: '#e8801a', open: 21, tilt: -3, lash: 9 })}
      ${brows(hair, { y: 300, tilt: 0, w: 6 })}${nose(T)}${mouth(T, 'calm')}${blush('#f08a6a')}
      ${shape('M180 336 C166 206 222 130 300 128 C378 130 434 206 420 336 C428 400 430 452 424 500 L384 500 C390 440 390 370 388 312 L212 312 C210 370 210 440 216 500 L176 500 C170 452 172 400 180 336Z', hair, T.ink)}
      ${line('M240 306 V262 M270 308 V250 M300 308 V246 M330 308 V250 M360 306 V262', '#5a2a2c', 4)}
      ${flat('M216 236 C230 184 266 162 306 158 C282 176 258 200 246 240Z', '#6b3236')}
      ${flat('M392 214 L424 196 L418 232 L436 256 L402 250 L384 274 L380 240 L352 222 L384 212 L388 180Z', '#ffb02e', `stroke="${T.ink}" stroke-width="4" stroke-linejoin="round"`)}
      <g transform="translate(486 470)">
        ${line('M0 -150 V-104', T.ink, 8)}
        <circle cx="0" cy="0" r="128" fill="#ffb02e" opacity=".22"/><circle cx="0" cy="0" r="92" fill="#ffcf6b" opacity=".3"/>
        ${shape('M-44 -104 H44 L58 -78 H-58Z', '#1d0b0a', T.ink)}
        ${shape('M-50 -78 H50 L42 74 H-42Z', '#fff0c9', T.ink, 6)}
        ${flame(0, 58, 1.2)}
        ${line('M-24 -78 L-20 74 M24 -78 L20 74', T.ink, 5)}
        ${shape('M-56 74 H56 V94 H-56Z', '#1d0b0a', T.ink)}
      </g>
      ${LOOSE}${flame(86, 300, 0.62)}${flame(56, 470, 0.42)}${flame(132, 190, 0.36)}`;
  },
};

function backdrop(faction: FactionId, id: SorcererId): string {
  const rnd = seeded([...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7));
  if (faction === 'kosen') {
    const smudge = Array.from({ length: 7 }, () =>
      `<ellipse cx="${(rnd() * 600).toFixed(0)}" cy="${(rnd() * 800).toFixed(0)}" rx="${(90 + rnd() * 140).toFixed(0)}" ry="${(20 + rnd() * 40).toFixed(0)}" fill="#dfeadf" opacity=".06" transform="rotate(${(-20 + rnd() * 20).toFixed(0)} 300 400)"/>`).join('');
    return `<rect width="600" height="800" fill="#1f463b"/>${smudge}
      <g fill="none" stroke="#dbe9dc" stroke-linecap="round" opacity=".6" filter="url(#chalk)">
        <circle cx="300" cy="350" r="268" stroke-width="5"/><circle cx="300" cy="350" r="246" stroke-width="2.5"/>
        <path d="M126 176 H474 V524 H126Z M300 104 L546 350 L300 596 L54 350Z" stroke-width="3"/>
        <path d="M300 60 V104 M300 596 V640 M10 350 H54 M546 350 H590" stroke-width="5"/>
      </g>`;
  }
  if (faction === 'mahoraga') {
    return `<rect width="600" height="800" fill="#c5ced8"/>
      <g fill="none">
        <circle cx="430" cy="250" r="330" stroke="#dde4eb" stroke-width="64"/>
        <path d="M430 28 A222 222 0 1 1 208 250" stroke="#2440d8" stroke-width="34"/>
        <path d="M546 250 A116 116 0 1 1 430 134" stroke="#131a2a" stroke-width="20"/>
      </g>
      <path d="M0 640 C160 590 420 700 600 620 V800 H0Z" fill="#131a2a" opacity=".9"/>`;
  }
  const cuts = Array.from({ length: 4 }, (_, i) => {
    const y = 40 + i * 190 + rnd() * 60;
    const w = 10 + rnd() * 34;
    return `<path d="M-20 ${(y + 190).toFixed(0)} L640 ${(y - 60).toFixed(0)} L640 ${(y - 60 + w).toFixed(0)} L-20 ${(y + 196).toFixed(0)}Z" fill="${i % 2 ? '#8e1409' : '#1d0b0a'}"/>`;
  }).join('');
  return `<rect width="600" height="800" fill="#cf2a14"/>${cuts}<rect width="600" height="800" fill="url(#tone)" opacity=".5"/>`;
}

/** cutout 為真時只畫人、沒有背景，拿來做剪影。 */
export function portraitSvg(faction: FactionId, id: SorcererId, cutout = false): string {
  const [body = '', loose = ''] = ART[id]().split(LOOSE);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
    <defs>
      ${dots('tone', '#8e1409')}
      <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7"/></filter>
      <filter id="cut" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="fat"/><feFlood flood-color="${CUT[faction]}"/><feComposite in2="fat" operator="in" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    ${cutout ? '' : backdrop(faction, id)}
    <g filter="url(#cut)">${body}</g>
    ${cutout ? '' : loose}
  </svg>`;
}

export function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
