import { useState } from "react";
import { useWorld } from "@/components/world/World";
export function Desk({
  launch,
  ask,
}: {
  launch: (id: string) => void;
  ask: () => void;
}) {
  const [tilt, set] = useState({ x: 0, y: 0 });
  const { wire, paused, radio } = useWorld();
  return (
    <section
      className="studio"
      onPointerMove={(e) => {
        if (paused || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        set({
          x: ((e.clientX - b.x) / b.width - 0.5) * 13,
          y: ((e.clientY - b.y) / b.height - 0.5) * 10,
        });
      }}
      onPointerLeave={() => set({ x: 0, y: 0 })}
    >
      <div
        className="deskstage"
        style={{
          transform: "rotateY(" + tilt.x + "deg) rotateX(" + -tilt.y + "deg)",
        }}
      >
        <div className="desk-plane" />
        <div className="screens">
          <button
            className="monitor left-monitor"
            onClick={() => launch("terminal")}
          >
            <span className="cli">
              ❯ karan@studio
              <br />$ open terminal<span className="caret"> ▋</span>
              <br />
              <br />
              ~/projects
              <br />├ pubmaxxing
              <br />├ evie
              <br />└ kstack
            </span>
          </button>
          <button
            className="monitor main-monitor"
            onClick={() => launch("lab")}
          >
            <span className="main-screen">
              <small>01 / AGENT LAB</small>
              <b>Build with me.</b>
              <span>Launch workspace ↗</span>
            </span>
          </button>
          <button
            className="monitor right-monitor"
            onClick={() => launch("print")}
          >
            <span className="meters">
              <span>GitHub / 2026</span>
              <b>5,577</b>
              <span>commit contributions</span>
              <i />
            </span>
          </button>
        </div>
        <button
          aria-label="Open Mac Studio"
          className="mac-box"
          onClick={() => launch("map")}
        >
          K<span>●</span>
        </button>
        <button
          aria-label="Open thinking room"
          className="keyboard"
          onClick={() => launch("graph")}
        />
        <button
          className="desk-orb"
          aria-label="Ask Evie at the desk"
          onClick={ask}
        >
          <i className="orb" />
        </button>
        <button
          className="speaker"
          onClick={() => radio(0)}
          aria-label="Tune into LondonMaxxing"
        >
          <i />
          <i />
        </button>
      </div>
      <p className="desk-tip">
        {wire
          ? "Input → plan → prototype → review. Open the central monitor to try it."
          : "Pick a screen, switch on the speaker or ask Evie."}
      </p>
    </section>
  );
}
