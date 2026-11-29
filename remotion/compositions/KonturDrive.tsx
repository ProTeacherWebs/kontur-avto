import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

const STAGE_W = 1280;
const FLOOR_Y = 548;
const CAR_W = 960;
const CAR_H = 536;
const CAR_LEFT_PARKED = (STAGE_W - CAR_W) / 2; // 160px

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function WheelGleam({
  cx,
  cy,
  radius,
  angleDeg,
  speedOpacity,
}: {
  cx: number;
  cy: number;
  radius: number;
  angleDeg: number;
  speedOpacity: number;
}) {
  if (speedOpacity <= 0.02) return null;
  const spokes = [0, 72, 144, 216, 288];

  return (
    <div
      style={{
        position: "absolute",
        left: cx - radius,
        top: cy - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: "9999px",
        transform: `rotate(${angleDeg}deg)`,
        opacity: speedOpacity,
        pointerEvents: "none",
      }}
    >
      {spokes.map((deg) => (
        <div
          key={deg}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 2,
            height: radius * 0.78,
            background:
              "linear-gradient(180deg, rgba(122,167,255,0.75) 0%, rgba(238,242,248,0.12) 70%, transparent 100%)",
            transformOrigin: "50% 0%",
            transform: `translate(-50%, 0) rotate(${deg}deg)`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 8,
          height: 8,
          borderRadius: "9999px",
          backgroundColor: "#7aa7ff",
          transform: "translate(-50%, -50%)",
          boxShadow: "0 0 10px rgba(37, 99, 235, 0.9)",
        }}
      />
    </div>
  );
}

interface TelemetryCalloutProps {
  x: number;
  y: number;
  anchorY: number;
  title: string;
  value: string;
  progress: number;
  align?: "left" | "right";
}

function TelemetryCallout({
  x,
  y,
  anchorY,
  title,
  value,
  progress,
  align = "left",
}: TelemetryCalloutProps) {
  const p = clamp01(progress);
  if (p <= 0.01) return null;

  const lineH = Math.max(12, anchorY - y);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: p,
        transform: `translateY(${(1 - p) * 8}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 26,
          width: 1,
          height: lineH,
          background:
            "linear-gradient(180deg, rgba(122,167,255,0.9) 0%, rgba(37,99,235,0.18) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -3,
          top: 23,
          width: 7,
          height: 7,
          borderRadius: "9999px",
          backgroundColor: "#2563eb",
          boxShadow: "0 0 12px rgba(59,130,246,0.95)",
        }}
      />
      <div
        style={{
          transform: align === "right" ? "translateX(-100%)" : "translateX(10px)",
          marginTop: -6,
          padding: "7px 11px",
          borderRadius: 6,
          border: "1px solid rgba(122, 167, 255, 0.35)",
          backgroundColor: "rgba(9, 12, 16, 0.88)",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            fontSize: 10,
            letterSpacing: "0.06em",
            color: "#7aa7ff",
            fontFamily: "ui-monospace, Consolas, monospace",
            marginBottom: 2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: "#eef2f8",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

export const KonturDrive: React.FC = () => {
  const frame = useCurrentFrame();

  // Horizontal motion of Car 1 (BMW Sedan)
  let car1X = 0;
  let car1Visible = true;
  if (frame <= 24) {
    car1X = interpolate(frame, [0, 24], [-960, 0], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (frame >= 52 && frame <= 69) {
    car1X = interpolate(frame, [52, 69], [0, 1460], {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (frame > 69) {
    car1Visible = false;
  }

  // Horizontal motion of Car 2 (Porsche Cayenne Coupe) -- trails in cleanly once BMW accelerates
  let car2X = -1280;
  let car2Visible = false;
  if (frame >= 59 && frame <= 78) {
    car2Visible = true;
    car2X = interpolate(frame, [59, 78], [-1280, 0], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (frame > 78 && frame <= 90) {
    car2Visible = true;
    car2X = interpolate(frame, [78, 90], [0, 1460], {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  // Total longitudinal travel drives multi-layer tunnel parallax
  const travelDistance =
    Math.max(0, car1X + 960) + (frame >= 59 ? Math.max(0, car2X + 1280) : 0);

  const layer1Shift = -(travelDistance * 0.22) % 320;
  const layer2Shift = -(travelDistance * 0.45) % 420;
  const floorShift = -(travelDistance * 0.78) % 160;

  // Derived speed intensities for wheel gleam & subtle brake/pitch dynamics
  const car1Velocity =
    frame < 24
      ? clamp01((24 - frame) / 14)
      : frame >= 52 && frame <= 69
        ? clamp01((frame - 52) / 9)
        : 0;
  const car2Velocity =
    frame >= 59 && frame < 78
      ? clamp01((78 - frame) / 13)
      : frame >= 78 && frame <= 90
        ? clamp01((frame - 78) / 8)
        : 0;

  const car1BrakePulse =
    frame >= 17 && frame <= 26
      ? Math.sin(((frame - 17) / 9) * Math.PI)
      : 0;
  const car2BrakePulse =
    frame >= 72 && frame <= 79
      ? Math.sin(((frame - 72) / 7) * Math.PI)
      : 0;

  // Act labels
  const actIndex =
    frame < 24 ? 1 : frame < 52 ? 2 : frame < 79 ? 3 : 4;
  const actTitle =
    actIndex === 1
      ? "ВЪЕЗД НА ПОСТ ПРИЁМКИ"
      : actIndex === 2
        ? "ЛАЗЕРНЫЙ СКАН ПО 42 ТОЧКАМ"
        : actIndex === 3
          ? "3D РАЗВАЛ-СХОЖДЕНИЕ КРОССОВЕРА"
          : "КОНТРОЛЬ ПРОЙДЕН И ВЫДАЧА";

  // Laser scan (Act 2: frames 24..51) sweeping right-to-left across sedan
  const scanActive = frame >= 24 && frame <= 51;
  const scanX = interpolate(frame, [24, 50], [1080, 210], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Alignment crosshair intensity (Act 3: frames 71..81)
  const alignOpacity =
    frame >= 71 && frame <= 81
      ? interpolate(frame, [71, 74, 78, 81], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Green verification lock badges
  const car1OkOpacity =
    frame >= 47 && frame <= 56
      ? interpolate(frame, [47, 50, 54, 56], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const endBannerOpacity =
    frame >= 87
      ? interpolate(frame, [87, 92], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const progressPct = Math.round((frame / 95) * 100);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080c",
        color: "#eef2f8",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Background atmospheric depth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 90% 65% at 50% 42%, #0e141f 0%, #06080c 72%)",
        }}
      />

      {/* Parallax Layer 1: Background architectural panels and bays */}
      <div
        style={{
          position: "absolute",
          left: layer1Shift - 320,
          top: 72,
          width: 2560,
          height: FLOOR_Y - 72,
          display: "flex",
        }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 320,
              height: "100%",
              borderRight: "1px solid rgba(238, 242, 248, 0.045)",
              position: "relative",
              padding: "22px 24px",
            }}
          >
            <span
              style={{
                fontFamily: "ui-monospace, Consolas, monospace",
                fontSize: 11,
                color: "rgba(122, 167, 255, 0.36)",
                letterSpacing: "0.08em",
              }}
            >
              ПОСТ 0{((i % 4) + 1).toString()}
            </span>
          </div>
        ))}
      </div>

      {/* Parallax Layer 2: Overhead steel ceiling LED strips & structural stanchions */}
      <div
        style={{
          position: "absolute",
          left: layer2Shift - 420,
          top: 46,
          width: 2940,
          height: FLOOR_Y - 46,
          display: "flex",
        }}
      >
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 420,
              height: "100%",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 60,
                top: 0,
                width: 260,
                height: 3,
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(238,242,248,0.42) 25%, rgba(122,167,255,0.65) 50%, rgba(238,242,248,0.42) 75%, transparent 100%)",
                boxShadow: "0 10px 36px rgba(59, 130, 246, 0.14)",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                width: 12,
                height: "100%",
                background:
                  "linear-gradient(180deg, rgba(20,27,36,0.7) 0%, rgba(14,19,26,0.22) 100%)",
                borderLeft: "1px solid rgba(238, 242, 248, 0.05)",
              }}
            />
          </div>
        ))}
      </div>

      {/* Floor deck & cobalt center guide rail */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: FLOOR_Y,
          bottom: 0,
          background:
            "linear-gradient(180deg, #0b1017 0%, #070a0f 45%, #05070b 100%)",
          borderTop: "1px solid rgba(238, 242, 248, 0.14)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 26,
            height: 1,
            background:
              "linear-gradient(90deg, transparent 5%, rgba(37,99,235,0.5) 50%, transparent 95%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: floorShift - 160,
            top: 0,
            width: 2240,
            height: 44,
            display: "flex",
          }}
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 160,
                height: "100%",
                borderLeft: "1px solid rgba(238, 242, 248, 0.11)",
                paddingTop: 10,
                paddingLeft: 8,
                fontFamily: "ui-monospace, Consolas, monospace",
                fontSize: 10,
                color: "rgba(152, 164, 184, 0.45)",
              }}
            >
              {(i * 2).toFixed(1)} м
            </div>
          ))}
        </div>
      </div>

      {/* Inspection bay floor target ring */}
      <div
        style={{
          position: "absolute",
          left: 365,
          top: FLOOR_Y - 4,
          width: 590,
          height: 12,
          borderRadius: "9999px",
          background:
            "radial-gradient(ellipse, rgba(37,99,235,0.42) 0%, transparent 74%)",
        }}
      />

      {/* CAR 1: BMW Sport Sedan */}
      {car1Visible && (
        <div
          style={{
            position: "absolute",
            left: CAR_LEFT_PARKED + car1X,
            top: 127 + (car1BrakePulse * 1.8),
            width: CAR_W,
            height: CAR_H,
            pointerEvents: "none",
          }}
        >
          {/* Forward headlight volumetric beam */}
          <div
            style={{
              position: "absolute",
              left: 874,
              top: 266,
              width: 440,
              height: 155,
              background:
                "linear-gradient(90deg, rgba(226,238,255,0.22) 0%, rgba(122,167,255,0.08) 42%, transparent 96%)",
              clipPath: "polygon(0% 18%, 100% 0%, 100% 100%, 0% 24%)",
              filter: "blur(6px)",
              opacity: 0.55 + car1Velocity * 0.35,
            }}
          />

          {/* Brake tailglow on deceleration */}
          {car1BrakePulse > 0.05 && (
            <div
              style={{
                position: "absolute",
                left: 36,
                top: 224,
                width: 96,
                height: 60,
                borderRadius: "9999px",
                background:
                  "radial-gradient(circle, rgba(239,68,68,0.58) 0%, transparent 72%)",
                opacity: car1BrakePulse,
              }}
            />
          )}

          {/* Ground contact shadow */}
          <div
            style={{
              position: "absolute",
              left: 100,
              top: 406,
              width: 790,
              height: 36,
              borderRadius: "9999px",
              background:
                "radial-gradient(ellipse, rgba(0,0,0,0.92) 45%, transparent 80%)",
            }}
          />

          <div
            style={{
              width: "100%",
              height: "100%",
              WebkitMaskImage:
                "radial-gradient(49% 40% at 50% 55%, #000 76%, transparent 98%)",
              maskImage:
                "radial-gradient(49% 40% at 50% 55%, #000 76%, transparent 98%)",
            }}
          >
            <Img
              src={staticFile("remotion/car-sedan-profile.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>

          <WheelGleam
            cx={232}
            cy={355}
            radius={42}
            angleDeg={(car1X / 42) * 57.3}
            speedOpacity={car1Velocity * 0.42}
          />
          <WheelGleam
            cx={773}
            cy={355}
            radius={42}
            angleDeg={(car1X / 42) * 57.3}
            speedOpacity={car1Velocity * 0.42}
          />
        </div>
      )}

      {/* CAR 2: Porsche Cayenne Coupe */}
      {car2Visible && (
        <div
          style={{
            position: "absolute",
            left: CAR_LEFT_PARKED + car2X,
            top: 126 + (car2BrakePulse * 2.0),
            width: CAR_W,
            height: CAR_H,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 874,
              top: 238,
              width: 440,
              height: 175,
              background:
                "linear-gradient(90deg, rgba(226,238,255,0.22) 0%, rgba(122,167,255,0.08) 42%, transparent 96%)",
              clipPath: "polygon(0% 16%, 100% 0%, 100% 100%, 0% 22%)",
              filter: "blur(6px)",
              opacity: 0.55 + car2Velocity * 0.35,
            }}
          />

          {car2BrakePulse > 0.05 && (
            <div
              style={{
                position: "absolute",
                left: 52,
                top: 204,
                width: 100,
                height: 60,
                borderRadius: "9999px",
                background:
                  "radial-gradient(circle, rgba(239,68,68,0.58) 0%, transparent 72%)",
                opacity: car2BrakePulse,
              }}
            />
          )}

          <div
            style={{
              position: "absolute",
              left: 98,
              top: 406,
              width: 780,
              height: 36,
              borderRadius: "9999px",
              background:
                "radial-gradient(ellipse, rgba(0,0,0,0.92) 45%, transparent 80%)",
            }}
          />

          <div
            style={{
              width: "100%",
              height: "100%",
              WebkitMaskImage:
                "radial-gradient(49% 40% at 50% 55%, #000 76%, transparent 98%)",
              maskImage:
                "radial-gradient(49% 40% at 50% 55%, #000 76%, transparent 98%)",
            }}
          >
            <Img
              src={staticFile("remotion/car-suv-profile.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>

          <WheelGleam
            cx={228}
            cy={354}
            radius={45}
            angleDeg={(car2X / 45) * 57.3}
            speedOpacity={car2Velocity * 0.42}
          />
          <WheelGleam
            cx={755}
            cy={354}
            radius={45}
            angleDeg={(car2X / 45) * 57.3}
            speedOpacity={car2Velocity * 0.42}
          />
        </div>
      )}

      {/* Act 2 Cobalt Laser Scanner & Telemetry Callouts */}
      {scanActive && (
        <>
          <div
            style={{
              position: "absolute",
              left: scanX - 24,
              top: 130,
              width: 48,
              height: FLOOR_Y - 125,
              background:
                "linear-gradient(90deg, transparent 0%, rgba(37,99,235,0.22) 45%, rgba(122,167,255,0.9) 50%, rgba(37,99,235,0.22) 55%, transparent 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: scanX,
              top: 120,
              width: 2,
              height: FLOOR_Y - 115,
              backgroundColor: "#93c5fd",
              boxShadow: "0 0 22px rgba(59,130,246,1)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* Act 2 Telemetry Nodes */}
      {frame >= 26 && frame <= 54 && (
        <>
          <TelemetryCallout
            x={960}
            y={128}
            anchorY={392}
            title="ДВИГАТЕЛЬ"
            value="ГРМ 0.2 deg / 3.6 бар"
            progress={(frame - 26) / 5}
            align="right"
          />
          <TelemetryCallout
            x={970}
            y={212}
            anchorY={436}
            title="ТОРМОЗА"
            value="Диск 35.8 мм / 0.02 мм"
            progress={(frame - 31) / 5}
          />
          <TelemetryCallout
            x={600}
            y={136}
            anchorY={395}
            title="АКПП"
            value="-4 мс / 40 C"
            progress={(frame - 37) / 5}
          />
          <TelemetryCallout
            x={330}
            y={170}
            anchorY={428}
            title="ПОДВЕСКА"
            value="Схождение +0.08 deg"
            progress={(frame - 42) / 5}
            align="right"
          />
        </>
      )}

      {/* Act 2 Passed Badge */}
      {car1OkOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 118,
            transform: "translateX(-50%)",
            opacity: car1OkOpacity,
            padding: "8px 16px",
            borderRadius: 6,
            border: "1px solid rgba(34, 197, 94, 0.55)",
            backgroundColor: "rgba(9, 12, 16, 0.92)",
            color: "#4ade80",
            fontFamily: "ui-monospace, Consolas, monospace",
            fontSize: 12,
            letterSpacing: "0.08em",
          }}
        >
          42 ТОЧКИ: ДОПУСК OEM ПОДТВЕРЖДЁН
        </div>
      )}

      {/* Act 3 3D Hunter Alignment Crosshairs around SUV Wheels */}
      {alignOpacity > 0.02 && (
        <>
          {[CAR_LEFT_PARKED + 228, CAR_LEFT_PARKED + 755].map((wx, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: wx - 62,
                top: 480 - 62,
                width: 124,
                height: 124,
                borderRadius: "9999px",
                border: "1.5px solid rgba(122, 167, 255, 0.85)",
                boxShadow: "0 0 24px rgba(37, 99, 235, 0.45)",
                opacity: alignOpacity,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: -14,
                  width: 1,
                  height: 152,
                  backgroundColor: "rgba(122, 167, 255, 0.55)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: -14,
                  top: "50%",
                  width: 152,
                  height: 1,
                  backgroundColor: "rgba(122, 167, 255, 0.55)",
                }}
              />
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 126,
              transform: "translateX(-50%)",
              opacity: alignOpacity,
              padding: "8px 16px",
              borderRadius: 6,
              border: "1px solid rgba(122, 167, 255, 0.5)",
              backgroundColor: "rgba(9, 12, 16, 0.9)",
              color: "#7aa7ff",
              fontFamily: "ui-monospace, Consolas, monospace",
              fontSize: 12,
              letterSpacing: "0.08em",
            }}
          >
            3D РАЗВАЛ-СХОЖДЕНИЕ: +0.04 DEG / ОСИ В НОРМЕ
          </div>
        </>
      )}

      {/* Act 4 Clean End Telemetry Card */}
      {endBannerOpacity > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: endBannerOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: "ui-monospace, Consolas, monospace",
              fontSize: 12,
              letterSpacing: "0.14em",
              color: "#22c55e",
              marginBottom: 10,
            }}
          >
            ДИАГНОСТИКА И РЕГЛАМЕНТ ЗАВЕРШЕНЫ
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#eef2f8",
            }}
          >
            КОНТУР АВТО
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 15,
              color: "#98a4b8",
            }}
          >
            24 месяца гарантии на работы и установленные узлы
          </div>
        </div>
      )}

      {/* Top Swiss HUD bar */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 36,
          right: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(238, 242, 248, 0.09)",
          paddingBottom: 12,
          fontSize: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              fontFamily: "ui-monospace, Consolas, monospace",
              color: "#7aa7ff",
            }}
          >
            0{actIndex} / 04
          </span>
          <span style={{ color: "#eef2f8", fontWeight: 500, letterSpacing: "0.04em" }}>
            {actTitle}
          </span>
        </div>
        <div
          style={{
            fontFamily: "ui-monospace, Consolas, monospace",
            color: "#6c7a90",
          }}
        >
          КАДР {String(frame + 1).padStart(2, "0")} / 96
        </div>
      </div>

      {/* Bottom Swiss progress rail */}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          left: 36,
          right: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          fontSize: 11,
          fontFamily: "ui-monospace, Consolas, monospace",
          color: "#6c7a90",
        }}
      >
        <span>КОНТУР АВТО МОСКВА</span>
        <div
          style={{
            flex: 1,
            height: 2,
            backgroundColor: "rgba(238, 242, 248, 0.12)",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${progressPct}%`,
              backgroundColor: "#2563eb",
            }}
          />
        </div>
        <span style={{ color: "#7aa7ff" }}>{progressPct}%</span>
      </div>
    </AbsoluteFill>
  );
};
