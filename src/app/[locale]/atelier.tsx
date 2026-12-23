import { memo, useId, type CSSProperties } from "react";
import { editions } from "./editions";
const series = (n: number, f: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{f(i)}</g>);
const gold = "#ffd888",
  ivory = "#fff4da",
  pink = "#fb6087";
function Artwork({
  id,
  photo,
  phase = 0,
}: {
  id: number;
  photo?: string;
  phase?: number;
}) {
  const uid = useId().replace(/:/g, ""),
    [dark, light] = editions[id],
    a = "#" + light,
    b = "#" + dark,
    metal = "url(#g" + uid + ")",
    glass = "url(#b" + uid + ")";
  const heart = (
    <path fill={pink} d="M0 32C-87-20-28-59 0-26C28-59 87-20 0 32" />
  );
  const star = (
    <path
      d="M0-48 13-16 47-14 21 8 29 43 0 24-29 43-21 8-47-14-13-16Z"
      fill={metal}
    />
  );
  function subject() {
    switch (id) {
      case 0:
        return (
          <>
            <ellipse cy="59" rx="83" ry="16" fill={metal} />
            <rect
              x="-65"
              y="-5"
              width="130"
              height="61"
              rx="12"
              fill="#e56183"
            />
            <path
              d="M-65 10V-5Q-65-24 0-24T65-5V18Q51 46 39 17T15 24T-12 17T-37 25T-65 10"
              fill={ivory}
            />
            {series(5, (i) => (
              <g transform={"translate(" + (i - 2) * 22 + " -15)"}>
                <rect
                  x="-4"
                  y="-30"
                  width="8"
                  height="34"
                  rx="3"
                  fill={i % 2 ? a : pink}
                />
                <path
                  className="flame"
                  fill={gold}
                  d="M0-58Q-16-32 0-32Q14-32 0-58"
                />
              </g>
            ))}
          </>
        );
      case 1:
        return (
          <>
            <path
              d="M-40 2L-12 54H12L40 2"
              fill="none"
              stroke={gold}
              strokeWidth="3"
            />
            <path d="M-13 49H13L10 69H-10Z" fill={metal} />
            {[58, 39, 17].map((r, i) => (
              <ellipse
                key={r}
                cy="-22"
                rx={r}
                ry="56"
                fill={[pink, ivory, "#ff925d"][i]}
              />
            ))}
          </>
        );
      case 2:
        return (
          <>
            {series(3, (i) => (
              <g
                transform={
                  [
                    "translate(-50 24) scale(.55)",
                    "translate(54 28) scale(.48)",
                    "translate(0 -14)",
                  ][i]
                }
              >
                <g className="sparks">
                  {series(18, (j) => (
                    <g
                      transform={"rotate(" + j * 20 + ")"}
                      stroke={j % 2 ? gold : a}
                      strokeWidth="3"
                      strokeLinecap="round"
                    >
                      <path d="M0 13V40M0 51V54" />
                      <circle cy="68" r="2" fill={ivory} />
                    </g>
                  ))}
                </g>
              </g>
            ))}
          </>
        );
      case 3:
        return (
          <>
            <path
              d="M0 73Q-16 32 1 0M-4 62Q23 25 51 31Q33 68-4 62"
              fill="#9bc67d"
              stroke="#bada98"
              strokeWidth="3"
            />
            <g transform="translate(0 -16)">
              <g className="wheel">
                {series(12, (i) => (
                  <ellipse
                    transform={"rotate(" + i * 30 + ")"}
                    cy="-30"
                    rx="18"
                    ry="33"
                    fill={i % 2 ? pink : a}
                    opacity=".81"
                  />
                ))}
              </g>
              <circle r="23" fill={metal} />
            </g>
          </>
        );
      case 4:
        return (
          <>
            <rect
              x="-34"
              y="-70"
              width="68"
              height="91"
              rx="34"
              stroke={metal}
              strokeWidth="12"
              fill="none"
            />
            <g transform="translate(0 22) scale(1.52)">{heart}</g>
            <path d="M-4 14A10 10 0 1 1 4 14L7 35H-7Z" fill={b} />
          </>
        );
      case 5:
        return (
          <>
            <circle cy="-10" r="64" fill={metal} />
            {series(9, (i) => (
              <path
                transform={"translate(0 " + (14 + i * 7) + ")"}
                d="M-94 0Q-70-9-47 0T0 0T47 0T94 0"
                stroke={i % 2 ? a : b}
                strokeWidth="6"
                fill="none"
                className="tide"
              />
            ))}
            <path d="M-28 -20Q-12-28 0-10Q9-31 28-29Q12-24 0-2Z" fill={b} />
          </>
        );
      case 6:
        return (
          <>
            {[-22, 22].map((x) => (
              <circle
                key={x}
                r="43"
                cx={x}
                cy="7"
                stroke={metal}
                strokeWidth="10"
                fill="none"
              />
            ))}
            <path fill={ivory} d="M3-55 10-66H35L43-55 23-34Z" />
            <path fill={a} d="M3-55H43L23-34Z" />
          </>
        );
      case 7:
        return (
          <>
            <path stroke={gold} strokeWidth="5" d="M-86 46H86M-86 58H86" />
            <rect
              x="-77"
              y="-38"
              width="154"
              height="74"
              rx="19"
              fill={metal}
            />
            {series(5, (i) => (
              <rect
                x={-66 + i * 28}
                y="-23"
                width="20"
                height="29"
                rx="4"
                fill={b}
              />
            ))}
            <path d="M-77 18H77" stroke={pink} strokeWidth="8" />
            {series(4, (i) => (
              <circle
                cx={-53 + i * 35}
                cy="34"
                r="11"
                fill={b}
                stroke={ivory}
                strokeWidth="4"
              />
            ))}
          </>
        );
      case 8:
        return (
          <>
            <circle r="74" fill="#171225" stroke={gold} strokeWidth="2" />
            {series(8, (i) => (
              <circle r={31 + i * 5} fill="none" stroke="#ffffff25" />
            ))}
            <g className="wheel">
              <circle r="26" fill={pink} />
              <circle r="5" fill={ivory} />
              <path
                d="M-17-8Q-10-22 9-16"
                stroke={ivory}
                fill="none"
                strokeWidth="3"
              />
            </g>
            <path
              d="M78-64V-25L45 22"
              stroke={metal}
              strokeWidth="9"
              fill="none"
              strokeLinecap="round"
            />
          </>
        );
      case 9:
        return (
          <>
            <path d="M-70 49V-35H-36L-24-53H25L37-35H70V49Z" fill={metal} />
            <path d="M-70-13H70V34H-70Z" fill="#ab533f" />
            <circle r="39" fill={b} stroke={ivory} strokeWidth="6" />
            <circle r="24" fill={glass} />
            <circle cx="-8" cy="-8" r="8" fill="white" />
            <rect
              className="flame"
              x="42"
              y="-30"
              width="19"
              height="11"
              rx="3"
              fill="white"
            />
          </>
        );
      case 10:
        return (
          <>
            <path d="M-84 32H84L48 60H-48Z" fill={metal} />
            <path d="M-4 21H-67L-4-74Z" fill={ivory} />
            <path d="M5-60Q63-31 65 21H5" fill={pink} />
            <path
              className="tide"
              d="M-95 63Q-70 55-47 63T0 63T47 63T95 63"
              fill="none"
              stroke={a}
              strokeWidth="5"
            />
          </>
        );
      case 11:
        return (
          <g transform="rotate(19)">
            <path
              d="M0 36Q-62 52 0 70T0 99"
              stroke={ivory}
              fill="none"
              strokeWidth="3"
            />
            <path d="M0-79 59-32 0 43-59-32Z" fill={metal} />
            <path d="M0-79 59-32H0V43L-59-32H0" fill={pink} />
          </g>
        );
      case 12:
        return (
          <>
            <path d="M-60 63V-10L0-61 60-10V63" fill={metal} />
            <path
              d="M-78-4 0-72 78-4"
              stroke="#e67a62"
              strokeWidth="13"
              fill="none"
            />
            <path d="M-15 63V27A15 15 0 1 1 15 27V63" fill={b} />
            <circle cy="-18" r="13" fill={ivory} className="flame" />
          </>
        );
      case 13:
        return (
          <>
            <circle
              cx="54"
              cy="13"
              r="22"
              stroke={ivory}
              strokeWidth="10"
              fill="none"
            />
            <path d="M-63-7H61Q58 52 15 53H-15Q-58 52-63-7" fill={ivory} />
            <ellipse cy="-7" rx="60" ry="10" fill="#ad572e" />
            {series(3, (i) => (
              <path
                transform={"translate(" + (i - 1) * 23 + " -14)"}
                d="M0 0C24-25-20-31 0-59"
                stroke={a}
                strokeWidth="4"
                fill="none"
                className="flame"
              />
            ))}
          </>
        );
      case 14:
        return (
          <>
            <path
              d="M0 70V-43M0 28L-41-9M0 14L40-18"
              stroke={gold}
              strokeWidth="7"
            />
            {series(13, (i) => (
              <circle
                cx={Math.cos(i * 2.4) * Math.sqrt(i) * 15}
                cy={Math.sin(i * 2.4) * Math.sqrt(i) * 13 - 23}
                r="23"
                fill={[a, "#64b89c", "#f3b97f"][i % 3]}
                opacity=".89"
              />
            ))}
            {heart}
          </>
        );
      case 15:
        return (
          <>
            <path d="M-55-9V29Q0 65 55 29V-9" fill={a} />
            <path
              d="M-90-20 0-58 90-20 0 18Z"
              fill={glass}
              stroke={ivory}
              strokeWidth="3"
            />
            <path d="M0-20H68V46" stroke={gold} strokeWidth="4" fill="none" />
            <circle cy="46" cx="68" r="8" fill={gold} />
          </>
        );
      case 16:
        return (
          <>
            <path
              d="M-45-41H-76Q-73 5-28 7M45-41H76Q73 5 28 7M0 13V56M-33 58H33"
              stroke={metal}
              strokeWidth="10"
              fill="none"
            />
            <path d="M-52-59H52Q47 21 0 24Q-47 21-52-59" fill={metal} />
            <g transform="translate(0 -22) scale(.44)">{star}</g>
          </>
        );
      case 17:
        return (
          <>
            <path d="M-95 63-30-31 12 27 55-23 99 63" fill={a} />
            <path d="M-76 63 7-55 84 63" fill={ivory} />
            <path d="M7-55V63H84Z" fill={glass} />
            <path
              d="M7-55V-86L48-76 7-67"
              fill={pink}
              stroke={pink}
              strokeWidth="3"
            />
          </>
        );
      case 18:
        return (
          <>
            <g className="wheel">
              {series(12, (i) => (
                <g transform={"rotate(" + i * 30 + ")"}>
                  <path d="M0-70L35-61 0 0" fill="none" stroke="#a6e4ff80" />
                  <circle
                    cy="-70"
                    r={i % 3 ? 5 : 10}
                    fill={i % 3 ? a : ivory}
                  />
                </g>
              ))}
            </g>
            <circle r="42" fill="#367bf2" />
            <path
              d="M-20 14Q-31 0-18-12Q-7-22 3-11Q25-26 25-2Q25 9 0 25Z"
              fill="white"
            />
          </>
        );
      case 19:
        return (
          <>
            <rect
              x="-76"
              y="-51"
              width="152"
              height="102"
              rx="26"
              fill="#ff3148"
              stroke="#ffb492"
              strokeWidth="3"
            />
            <path d="M-15-26 29 0-15 26Z" fill="white" />
            {series(9, (i) => (
              <g fill={ivory}>
                <rect x={-61 + i * 14} y="-43" width="9" height="6" />
                <rect x={-61 + i * 14} y="37" width="9" height="6" />
              </g>
            ))}
          </>
        );
      default:
        return (
          <>
            {series(21, (i) => (
              <rect
                className="beat"
                style={{ animationDelay: -i * 0.19 + "s" }}
                x={i * 8 - 83}
                y="-49"
                width="5"
                height="98"
                rx="2"
                fill={i % 2 ? pink : a}
              />
            ))}
            {[6, -6, 0].map((x) => (
              <path
                key={x}
                transform={"translate(" + x + " 0)"}
                d="M-16 18V-57L42-69V8A19 15 0 1 1 31-6V-43L-5-35V33A19 15 0 1 1-16 18"
                fill={x > 0 ? pink : x ? a : ivory}
              />
            ))}
          </>
        );
    }
  }
  return (
    <svg
      className={"atelier artno" + id}
      viewBox="0 0 240 214"
      aria-hidden="true"
      style={{ "--l": a } as CSSProperties}
    >
      <defs>
        <linearGradient id={"g" + uid} x2="1" y2="1">
          <stop stopColor="#fff9dd" />
          <stop offset=".32" stopColor={gold} />
          <stop offset=".6" stopColor="#ed9961" />
          <stop offset=".82" stopColor="#ffe5a8" />
          <stop offset="1" stopColor="#dc814b" />
        </linearGradient>
        <linearGradient id={"b" + uid} x2=".8" y2="1">
          <stop stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <g transform="translate(120 107)">
        <circle
          r="94"
          stroke={a}
          strokeOpacity=".31"
          fill={glass}
          fillOpacity=".16"
        />
        <circle
          r="101"
          stroke={gold}
          strokeDasharray="1 6"
          fill="none"
          className="wheel"
        />
        {series(16, (i) => (
          <g
            transform={
              "rotate(" +
              (i * 22.5 + phase * 12) +
              ") translate(0 -" +
              (89 + (i % 4) * 6) +
              ") scale(" +
              (i % 3 ? 0.07 : 0.14) +
              ")"
            }
          >
            {star}
          </g>
        ))}
        {photo ? (
          <image
            href={photo}
            x="-76"
            y="-76"
            width="152"
            height="152"
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <g className="subject">{subject()}</g>
        )}
      </g>
    </svg>
  );
}
export const Art = memo(Artwork);
