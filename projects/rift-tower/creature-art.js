import { CREATURES } from './creatures.js';

const palettes = {
  crawler: [0x4f304e, 0xa65b80, 0xe5a0a7],
  runner: [0x472b42, 0xc87379, 0xffc18c],
  scout: [0x634165, 0xd989ad, 0xcfbaf6],
  tank: [0x3f3349, 0x826087, 0xd5a1b0],
  spitter: [0x2f473d, 0x79a77c, 0xbce694],
  bomber: [0x533449, 0xa46486, 0xffa07e],
};

export function drawCreature(plot, e, x, y, time) {
  const {rect, polygon, line} = plot;
  const kind = e.kind || (e.air ? 'scout' : 'crawler');
  const [shadow, shell, light] = palettes[kind];
  const facing = -e.side;
  const piece = (color, points, alpha) => polygon(color, points.map(([dx, dy]) => [x + dx*facing, y + dy]), alpha);
  const stroke = (color, x1, y1, x2, y2, size = 2) => line(color, x + x1*facing, y + y1, x + x2*facing, y + y2, size);

  if (e.air) {
    const wing = Math.round(5 * Math.sin(time / 40 + x));
    piece(0x9177b0, [[-7,0],[-18,-19+wing],[-8,-15+wing],[1,-4]], .85);
    piece(light, [[-5,-1],[-4,-24-wing],[8,-17-wing],[4,-5],[0,0]], .88);
    piece(0xf8e0ff, [[-3,-5],[-2,-20-wing],[1,-15-wing]], .76);
    if (kind === 'bomber') {
      piece(0xbd7696, [[-8,1],[-16,-12-wing],[-3,-5-wing],[3,0]], .82);
      piece(shadow, [[-21,-1],[-15,-9],[-5,-8],[9,-5],[14,1],[6,8],[-13,9]]);
      piece(shell, [[-20,-2],[-13,-7],[-3,-6],[5,-3],[-1,5],[-14,5]]);
      piece(light, [[-14,2],[-8,3],[-6,6],[-12,8],[-17,5]]);
      stroke(light,-7,6,-1,10);
    } else {
      stroke(0x894d9a,-5,2,-14,8);
      piece(shadow,[[-13,1],[-7,-5],[3,-5],[12,-2],[15,2],[6,5],[-8,5]]);
      piece(shell,[[-9,-2],[-3,-6],[6,-5],[10,-1],[2,1]]);
    }
  } else {
    const stride = Math.round(3 * Math.sin(time / (kind === 'runner' ? 42 : 72) + x));
    for (const offset of [-9,-2,7]) {
      stroke(shell,offset,4,offset+stride+2,kind === 'runner' ? 8 : 11);
      stroke(shadow,offset+stride+2,kind === 'runner' ? 8 : 11,offset+stride-2,12);
    }
    if (kind === 'runner') {
      piece(shadow,[[-23,0],[-15,-4],[-7,-8],[3,-6],[15,-3],[20,1],[12,5],[-12,5]]);
      piece(shell,[[-20,0],[-7,-6],[9,-4],[15,-1],[5,2],[-9,3]]);
      stroke(light,13,1,22,-6);
      stroke(light,22,-6,24,-2,1);
    } else if (kind === 'tank') {
      piece(shadow,[[-22,6],[-22,-5],[-16,-13],[-4,-16],[5,-11],[12,-14],[18,-6],[23,-1],[18,7]]);
      piece(shell,[[-21,-5],[-15,-12],[-5,-14],[3,-10],[1,2],[-15,4]]);
      piece(light,[[0,-12],[11,-13],[17,-9],[14,-3],[3,-3]]);
      piece(0xe2bac1,[[15,-3],[26,-7],[24,-1],[17,4]]);
    } else {
      piece(shadow,[[-18,5],[-13,-6],[-6,-11],[4,-10],[11,-5],[15,-4],[18,1],[14,6],[-7,7]]);
      piece(shell,[[-15,-1],[-10,-8],[-4,-10],[3,-9],[10,-5],[5,-2],[-3,0]]);
      piece(light,[[-11,-7],[-4,-12],[-2,-10],[-5,-8]]);
      piece(shadow,[[14,2],[21,0],[18,4],[14,5]]);
      if (kind === 'spitter') {
        piece(shell,[[-12,-7],[-11,-16],[-5,-19],[2,-19],[8,-13],[6,-6],[1,-4]]);
        piece(light,[[-7,-15],[-2,-17],[3,-16],[4,-13],[-5,-12]]);
        stroke(light,13,0,22,-1,2);
      }
    }
  }
  rect(kind === 'spitter' ? 0xd2f8a7 : 0xffc398, x + facing*11-1, y-1, 3, 2);
}

export function paintSpecimen(canvas, kind) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const rect = (color, x, y, w, h) => {
    context.fillStyle = '#' + color.toString(16).padStart(6, '0');
    context.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const polygon = (color, points, alpha = 1) => {
    context.globalAlpha = alpha;
    context.fillStyle = '#' + color.toString(16).padStart(6, '0');
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fill();
    context.globalAlpha = 1;
  };
  const line = (color, x, y, x2, y2, width = 2) => {
    context.strokeStyle = '#' + color.toString(16).padStart(6, '0');
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x2, y2);
    context.stroke();
  };
  drawCreature({rect, polygon, line}, {kind, air: CREATURES[kind].air, side: -1}, 31, 29, 130);
}
