import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  random,
} from "remotion";

export const Universe = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({
    frame: frame - 30,
    fps,
    config: { damping: 18 },
  });

  const zoom = interpolate(
    frame,
    [0, durationInFrames - 1],
    [0.85, 1.15]
  );

  const opacity = interpolate(
    frame,
    [0, 25, 275, 299],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 35%, #17264e, #02040c 75%)",
        color: "white",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Estrellas animadas */}
      {Array.from({ length: 150 }, (_, i) => {
        const size = 1 + random(`size-${i}`) * 4;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`x-${i}`) * 1080,
              top: random(`y-${i}`) * 1920,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: "white",
              opacity:
                0.5 + Math.sin(frame / 20 + i) * 0.4,
            }}
          />
        );
      })}

      <AbsoluteFill style={{ opacity }}>
        {/* Encabezado */}
        <div
          style={{
            position: "absolute",
            top: 140,
            width: "100%",
            textAlign: "center",
            fontSize: 28,
            letterSpacing: 8,
            color: "#91baff",
          }}
        >
          CURIOSIDADES DEL UNIVERSO
        </div>

        {/* Planeta */}
        <div
          style={{
            position: "absolute",
            top: 390,
            left: 240,
            width: 600,
            height: 600,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 30% 25%, #d0eaff, #5597e8 25%, #1b3978 60%, #03091c 90%)",
            boxShadow:
              "0 0 100px rgba(70,130,255,0.45)",
            transform: `scale(${zoom})`,
          }}
        />

        {/* Texto animado */}
        <div
          style={{
            position: "absolute",
            top: 1180,
            width: "100%",
            textAlign: "center",
            opacity: entrance,
            transform: `translateY(${(1 - entrance) * 100}px)`,
          }}
        >
          <div
            style={{
              fontSize: 42,
              color: "#91baff",
              letterSpacing: 5,
            }}
          >
            LA LUZ DEL SOL TARDA
          </div>

          <div
            style={{
              fontSize: 130,
              fontWeight: 900,
              marginTop: 25,
            }}
          >
            8 MINUTOS
          </div>

          <div
            style={{
              fontSize: 70,
              fontWeight: 800,
              color: "#91baff",
            }}
          >
            Y 20 SEGUNDOS
          </div>

          <div
            style={{
              fontSize: 48,
              marginTop: 30,
              color: "#c4ccdc",
            }}
          >
            en llegar a la Tierra.
          </div>
        </div>
      </AbsoluteFill>

      {/* Barra de progreso */}
      <div
        style={{
          position: "absolute",
          bottom: 100,
          left: 100,
          width: 880,
          height: 8,
          backgroundColor: "#ffffff22",
          borderRadius: 10,
        }}
      >
        <div
          style={{
            width: `${(frame / (durationInFrames - 1)) * 100}%`,
            height: "100%",
            backgroundColor: "#91baff",
            borderRadius: 10,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
