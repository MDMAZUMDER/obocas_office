import { useShop } from "./shop";
import { type ReactNode } from "react";
const cream = "#fff8e6",
  rose = "#ea526b",
  gold = "#ffc352",
  leaf = "#388877",
  ink = "#48304a",
  sky = "#92cae6",
  lilac = "#ab91df",
  blush = "#ffacc1";
function Heart({
  x = 120,
  y = 90,
  size = 1,
  color = rose,
}: {
  x?: number;
  y?: number;
  size?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path
        fill={color}
        d="M0 32C-6 28-47 3-34-20Q-22-38 0-18Q22-38 34-20C47 3 6 28 0 32Z"
      />
      <path stroke={cream} strokeWidth="4" d="M-26-11q1-8 9-8" />
    </g>
  );
}
function Flower({
  x,
  y,
  color = cream,
  r = 1,
}: {
  x: number;
  y: number;
  color?: string;
  r?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse
          key={i}
          transform={`rotate(${i * 40})`}
          cy="-16"
          rx="8"
          ry="14"
          fill={color}
        />
      ))}
      <circle r="11" fill={gold} />
      <path d="M-4 1q4 6 8 0" strokeWidth="1.5" />
    </g>
  );
}
function Star({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r})`}
      fill={gold}
      d="M0-14L4-5 14-4 6 3 9 14 0 8-9 14-6 3-14-4-4-5Z"
    />
  );
}
function Shine({ x, y }: { x: number; y: number }) {
  return (
    <path
      fill={cream}
      stroke="none"
      transform={`translate(${x} ${y})`}
      d="M0-11Q1 0 8 0Q1 1 0 11Q-1 1-8 0Q-1 0 0-11"
    />
  );
}
function Burst({ color }: { color: string }) {
  return (
    <g stroke={color} strokeWidth="4">
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          d={i % 2 ? "M0-25v-13" : "M0-18v-31"}
          transform={`rotate(${(i * 360) / 14} 0 0)`}
        />
      ))}
    </g>
  );
}
function shape(id: number): ReactNode {
  switch (id) {
    case 0:
      return (
        <>
          <path
            d="M72 93C45 61 66 30 87 46Q109 35 130 46C149 25 179 55 150 90"
            fill={cream}
          />
          <path d="M91 65v3m33-3v3m-23 4q4 6 7 0 4 6 8 0" strokeWidth="3" />
          <path stroke={blush} strokeWidth="6" d="M80 73h7m44 0h7" />
          <path fill={rose} d="M59 96h124l-6 49q-57 10-111 0Z" />
          <path d="M66 124q52 10 113 0" stroke={cream} strokeWidth="7" />
          <path
            d="M56 106Q47 83 82 84h75q34 0 29 23-11 16-23 0-8 23-21 0-14 17-25-1-13 20-23 1-14 20-19-1-9 14-19 0"
            fill={cream}
          />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${139 + i * 17} 87)`}>
              <path d="M-4 0v-27h8V0Z" fill={[sky, lilac, blush][i]} />
              <path
                className={"part p" + i}
                fill={gold}
                d="M0-28q-12-1 1-19 10 18-1 19Z"
              />
            </g>
          ))}
        </>
      );
    case 1:
      return (
        <>
          <rect x="44" y="57" width="152" height="84" rx="8" fill="#ff9caa" />
          <g className="part">
            <path d="M45 60L120 114 195 60Z" fill="#ffc5c6" />
            <Heart y={104} size={0.48} />
          </g>
          <path d="M48 137l49-41m95 41-49-41" strokeWidth="1.6" />
        </>
      );
    case 2:
      return (
        <>
          <path
            d="M120 120V48m0 69L64 65m56 50 55-52"
            stroke={leaf}
            strokeWidth="5"
          />
          <path
            d="M117 104Q77 111 75 84Q103 85 117 104M120 112Q146 82 165 97Q142 118 120 112"
            fill={leaf}
          />
          {[0, 1, 2].map((i) => (
            <g key={i} className={"part p" + i}>
              <Flower
                x={[67, 170, 119][i]}
                y={[62, 60, 43][i]}
                r={i === 2 ? 1.15 : 0.9}
                color={[cream, rose, gold][i]}
              />
            </g>
          ))}
          <path
            d="M94 103h52q-7 11 0 18 15 20-11 30h-30q-25-10-12-30 7-8 1-18"
            fill={sky}
          />
          <Heart size={0.34} y={131} />
        </>
      );
    case 3:
      return (
        <>
          <path
            fill={gold}
            d="M138 25A62 62 0 1 0 181 122A54 54 0 0 1 138 25Z"
          />
          <Star x={97} y={76} r={0.6} />
          <g className="part">
            <path d="M159 4v47" />
            <path fill={leaf} d="M134 76l25-27 25 27-7 40-18 14-18-14Z" />
            <path fill={cream} d="M144 77h30l-6 35h-18Z" />
            <path d="M159 78v33m0 19v10" />
            <circle cx="159" cy="141" r="4" fill={gold} />
          </g>
        </>
      );
    case 4:
      return (
        <>
          <path d="M106 125h28v30h-28Z" fill="#b27657" />
          <path
            d="M117 25L78 76h17L61 108h24l-32 31q67 10 134 0l-31-31h23l-34-32h16Z"
            fill={leaf}
          />
          <path
            d="M82 88q43 9 67-16m-78 49q46 12 90-13"
            stroke={cream}
            strokeWidth="3"
          />
          {[0, 1, 2].map((i) => (
            <circle
              className={"part p" + i}
              key={i}
              cx={[98, 145, 114][i]}
              cy={[96, 121, 58][i]}
              r="8"
              fill={[rose, gold, blush][i]}
            />
          ))}
          <Star x={118} y={27} />
        </>
      );
    case 5:
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={`translate(${80 + i * 38} ${36 - i * 4}) rotate(${i * 17 - 17} 0 55)`}
            >
              <g className={"part p" + i}>
                <rect x="-41" width="82" height="109" rx="4" fill={cream} />
                <path d="M-33 10h66v71h-66Z" fill={[lilac, sky, blush][i]} />
                <circle cy="31" cx="12" r="12" fill={gold} />
                <path d="M-33 76V57q19-32 38 0t28 0v24h-66Z" fill={leaf} />
                <path d="M-18 95h36" />
              </g>
            </g>
          ))}
        </>
      );
    case 6:
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={`translate(${[63, 171, 118][i]} ${[69, 59, 101][i]}) scale(${i === 2 ? 1.18 : 0.77})`}
            >
              <g className={"part p" + i}>
                <Burst color={[rose, cream, gold][i]} />
                <Star x={0} y={0} r={0.7} />
              </g>
            </g>
          ))}
        </>
      );
    case 7:
      return (
        <>
          <path d="M39 43h162v105H39Z" fill={rose} />
          <path
            d="M120 48Q87 26 46 34v101q40-7 74 9 34-17 74-9V34q-39-10-74 14Z"
            fill={cream}
          />
          <path d="M120 49v93M61 96h43m-43 10h37m-37 10h41" />
          <Heart x={83} y={69} size={0.54} />
          <g className="part">
            <path d="M120 48Q167 23 194 34v100q-34-6-74 10Z" fill="#ffeab4" />
            <Flower x={157} y={83} r={0.86} color={blush} />
          </g>
        </>
      );
    case 8:
      return (
        <>
          <path
            d="M52 6q12 53 68 57 53-4 68-57"
            stroke="#bd7a35"
            strokeDasharray="3 5"
            strokeWidth="5"
          />
          <circle cx="120" cy="57" r="10" fill={gold} />
          <Heart y={98} size={1.5} color={gold} />
          <Heart y={98} size={1.12} color={cream} />
          <g className="part">
            <Heart y={98} size={1.28} />
            <path d="M120 94v14" strokeWidth="5" />
            <circle cx="120" cy="92" r="6" fill={ink} />
          </g>
        </>
      );
    case 9:
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} className={"part p" + i}>
              <path
                d={
                  [
                    "M70 97q-7 38 50 58",
                    "M171 94q-5 45-51 61",
                    "M121 72q12 29-1 83",
                  ][i]
                }
              />
              <g
                transform={`translate(${[68, 173, 120][i]} ${[66, 66, 43][i]})`}
              >
                <path
                  d="M0 31C-42 11-34-33 0-33C33-33 44 10 0 31L6 37H-5Z"
                  fill={[rose, sky, gold][i]}
                />
                <path d="M-18-8q1-9 10-12" stroke={cream} strokeWidth="5" />
              </g>
            </g>
          ))}
        </>
      );
    case 10:
      return (
        <>
          <path
            d="M56 112L86 54 124 86 148 37 190 80"
            stroke="#9c90e1"
            strokeDasharray="4 6"
          />
          <path
            className="part"
            d="M56 112L86 54 124 86 148 37 190 80"
            stroke={cream}
          />
          {[
            [56, 112],
            [86, 54],
            [124, 86],
            [148, 37],
            [190, 80],
          ].map(([x, y], i) => (
            <Star key={i} x={x} y={y} r={i % 2 ? 0.8 : 1.05} />
          ))}
          <path d="M72 139Q107 107 126 132T191 123" stroke={blush} />
        </>
      );
    case 11:
      return (
        <>
          {[-1, 1].map((d, i) => (
            <g
              key={d}
              transform={`translate(${120 + d * 36} 90) scale(${-d} 1)`}
            >
              <g className={"part p" + i}>
                <path
                  d="M-23-50H23L17-10Q13 9 0 10Q-17 7-19-10Z"
                  fill={cream}
                />
                <path d="M-20-34Q0-27 20-34L16-10Q0 23-16-10Z" fill={gold} />
                <path d="M0 10V54m-20 0h40" />
                <circle r="4" cx="5" cy="-19" fill={cream} />
              </g>
            </g>
          ))}
          <Heart x={120} y={26} size={0.39} />
        </>
      );
    case 12:
      return (
        <>
          <path
            d="M19 126C71 165 91 119 62 111S48 165 135 113"
            strokeDasharray="4 6"
          />
          <g className="part">
            <path d="M43 68L204 24 150 133 111 97 86 114 89 84Z" fill={cream} />
            <path d="M89 84L204 24 111 97 86 114Z" fill={sky} />
            <path d="M111 97l-11-11 104-62" fill={lilac} />
            <Heart x={148} y={92} size={0.38} />
          </g>
        </>
      );
    case 13:
      return (
        <>
          <g className="part p0">
            <path
              fill={rose}
              d="M113 50C60-10 4 74 113 141L123 114 99 97 121 74Z"
            />
          </g>
          <g className="part p1">
            <path
              fill={blush}
              d="M129 50C180-10 238 74 129 141L139 114 115 97 137 74Z"
            />
          </g>
          <path
            className="stitches"
            d="M111 64l24-7m-27 35 22-6m-20 22 20-5m-17 25 22-6"
            strokeWidth="4"
            stroke={cream}
          />
        </>
      );
    case 14:
      return (
        <>
          <path d="M62 70h116v77H62Z" fill={lilac} />
          <path fill={gold} d="M107 70h26v77h-26Z" />
          <g className="part">
            <path
              d="M120 61C34 55 89-16 120 61C151-16 206 55 120 61"
              fill={gold}
            />
            <rect x="51" y="57" width="138" height="28" rx="6" fill={blush} />
            <path d="M104 57h32v28h-32Z" fill={gold} />
          </g>
        </>
      );
    case 15:
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={`translate(${[59, 181, 120][i]} ${[78, 78, 109][i]}) scale(${i === 2 ? 1.23 : 0.77})`}
            >
              <path d="M-47 0Q0 9 47 0Q32 40 0 38Q-37 36-47 0Z" fill={rose} />
              <path
                d="M-31 13q8 13 16 0 8 13 16 0 8 13 16 0 8 13 14 0"
                stroke={gold}
              />
              <path
                className={"part p" + i}
                d="M0 0C-37-11 1-31 4-57C27-19 21-5 0 0Z"
                fill={gold}
              />
            </g>
          ))}
        </>
      );
    case 16:
      return (
        <>
          <path
            d="M88 85L64 151 94 140 109 156 123 102 139 156 151 140 178 151 153 85Z"
            fill={rose}
          />
          <g className="part">
            <circle r="51" cx="120" cy="70" fill={gold} />
            <circle
              r="40"
              cx="120"
              cy="70"
              fill="#ffe5a1"
              strokeDasharray="3 5"
            />
            <Star x={120} y={68} r={2} />
          </g>
        </>
      );
    case 17:
      return (
        <>
          <Heart y={98} size={1.24} />
          <g className="part">
            <path fill="#494763" d="M62 30Q120 12 178 30L164 124H76Z" />
            <path d="M71 93Q120 102 169 93L165 121H75Z" fill={rose} />
            <ellipse cx="120" cy="124" rx="86" ry="14" fill="#68607f" />
            <path stroke={lilac} d="M81 41l5 36" strokeWidth="6" />
          </g>
        </>
      );
    case 18:
      return (
        <>
          <path d="M58 56L93 142 181 57 141 152Z" fill={cream} />
          <path
            d="M117 117Q73 124 48 39Q98 34 117 117M121 111Q173 105 198 36Q141 29 121 111"
            fill={leaf}
          />
          {[0, 1, 2].map((i) => (
            <g key={i} className={"part p" + i}>
              <Flower
                x={[81, 157, 119][i]}
                y={[66, 67, 42][i]}
                r={1.1}
                color={[rose, blush, cream][i]}
              />
            </g>
          ))}
          <path d="M62 88L142 152 177 88 99 151Z" fill="#fcd0b8" />
          <Heart y={121} size={0.42} />
        </>
      );
    case 19:
      return (
        <>
          <g className="part">
            <rect x="61" y="27" width="118" height="81" rx="22" fill={rose} />
            <rect x="69" y="36" width="102" height="61" rx="16" fill={cream} />
          </g>
          <g className="jewel">
            <circle cx="120" cy="96" r="25" stroke={gold} strokeWidth="8" />
            <path fill={sky} d="M120 81L100 62 108 52H132L140 62Z" />
            <path d="M101 62h38m-25-9 6 27 6-27" />
          </g>
          <path d="M48 103h144l-10 38q-61 13-124 0Z" fill="#bb405e" />
          <rect x="107" y="110" width="26" height="15" rx="4" fill={gold} />
        </>
      );
  }
}
export function Drawing({
  id,
  level = 3,
  opening = false,
}: {
  id: number;
  level?: number;
  opening?: boolean;
}) {
  const d = useShop().designs[id];
  const art = opening ? (d?.animation ?? id) : (d?.art ?? id);
  const motion = d?.motion ? " gift-" + d.motion : "";
  if (d?.image)
    return (
      <img alt="" className={"drawing original-photo" + motion} src={d.image} />
    );
  return <Illustration id={art} level={level} motion={motion} />;
}
function Illustration({
  id,
  level,
  motion,
}: {
  id: number;
  level: number;
  motion: string;
}) {
  return (
    <svg
      className={"drawing image" + id + " level" + level + motion}
      viewBox="0 0 240 170"
      fill="none"
      aria-hidden="true"
      stroke={ink}
      strokeWidth="2.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="120"
        cy="150"
        rx="76"
        ry="8"
        fill={ink}
        opacity=".09"
        stroke="none"
      />
      <Shine x={27} y={50} />
      <Shine x={205} y={118} />
      <Shine x={201} y={29} />
      {shape(id)}
    </svg>
  );
}
