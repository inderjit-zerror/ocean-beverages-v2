"use client";

import { useRef, useState } from "react";
import Bottle3D from "@/components/story/Bottle3D";
import { gsap, useGSAP } from "@/lib/gsap";
import { anatomy, flavours } from "@/data/home";
import { cutouts } from "@/data/story";

// Where each callout sits along the bottle. The bottle fills 86% of its canvas, centred.
const BOTTLE_TOP = 7;
const BOTTLE_SPAN = 86;

/*
  The bottle, explained by the bottle. The frame sticks while you scroll: the 3D
  bottle turns and each part of the label is called out in order. The swatches
  re-dress it in any flavour.
*/
export default function ReadTheBottle() {
  const root = useRef(null);
  const bottle = useRef(null);
  const [step, setStep] = useState(0);
  const [look, setLook] = useState(flavours[0].id);

  useGSAP(
    () => {
      let current = 0;
      gsap.to(
        {},
        {
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              const api = bottle.current;
              if (api) {
                api.state.spin = self.progress * Math.PI * 3;
                api.state.pitch = Math.sin(self.progress * Math.PI) * 0.12;
                api.invalidate();
              }
              const next = Math.min(anatomy.length - 1, Math.floor(self.progress * anatomy.length));
              if (next !== current) {
                current = next;
                setStep(next);
              }
            },
          },
        }
      );
    },
    { scope: root }
  );

  const dress = (id) => {
    setLook(id);
    bottle.current?.setLook(id);
  };

  const live = anatomy[step];

  return (
    <section ref={root} id="bottle" data-header="light" className="relative h-[300svh] bg-mist text-navy lg:h-[340svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <span aria-hidden="true" className="absolute left-1/2 top-[56%] size-[150vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#ffffff_0%,rgba(255,255,255,0)_70%)] lg:size-[70rem]" />

        <div className="absolute inset-x-0 top-[5.2rem] px-[1rem] text-center lg:top-[5.5rem]">
          <p className="eyebrow text-ocean">Read the bottle</p>
          <h2 className="display mt-[0.7rem] text-[9.6vw] lg:text-[4.4rem]">
            Nothing to hide. <span className="text-ocean">So we print it big.</span>
          </h2>
        </div>

        {/* Bottle and callouts share one box, so the lines always meet the label */}
        <div className="absolute left-1/2 top-[25svh] h-[46svh] w-[min(86vw,30rem)] -translate-x-1/2 lg:top-[24svh] lg:h-[66svh] lg:w-[34rem]">
          <span className="absolute bottom-[3%] left-1/2 h-[5%] w-[44%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgba(1,33,105,0.28),rgba(1,33,105,0))]" />
          <Bottle3D ref={bottle} look={flavours[0].id} drag fallback={cutouts[flavours[0].id]} className="h-full w-full" label="O’cean bottle in 3D. Drag to spin." />

          <ol className="pointer-events-none absolute inset-0 hidden lg:block">
            {anatomy.map((item, i) => {
              const on = i === step;
              const left = item.side === "left";
              return (
                <li
                  key={item.title}
                  aria-current={on ? "step" : undefined}
                  className={`absolute flex w-[21rem] items-start gap-[1rem] transition-[opacity,transform] duration-700 ease-expo ${
                    left ? "right-[calc(50%+12svh)] flex-row-reverse text-right" : "left-[calc(50%+12svh)]"
                  } ${on ? "opacity-100" : `opacity-25 ${left ? "translate-x-[0.8rem]" : "-translate-x-[0.8rem]"}`}`}
                  style={{ top: `calc(${BOTTLE_TOP}% + ${BOTTLE_SPAN}% * ${parseFloat(item.top) / 100})` }}
                >
                  <span className={`mt-[0.7rem] flex w-[5rem] shrink-0 items-center ${left ? "flex-row-reverse" : ""}`}>
                    <span className={`size-[0.55rem] rounded-full transition-colors duration-500 ${on ? "bg-ocean" : "bg-navy/40"}`} />
                    <span className={`h-px flex-1 origin-left transition-colors duration-500 ${on ? "bg-ocean" : "bg-navy/30"}`} />
                  </span>
                  <span>
                    <span className="eyebrow block text-ocean">0{i + 1}</span>
                    <span className="mt-[0.3rem] block font-display text-[1.7rem] font-bold leading-[1.05] tracking-[-0.02em]">{item.title}</span>
                    <span className="mt-[0.5rem] block text-[1rem] leading-[1.45] text-navy/70">{item.copy}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Phones: one callout at a time, under the bottle */}
        <div className="absolute inset-x-[1rem] bottom-[5.6rem] lg:hidden">
          <div key={step} className="animate-bubble rounded-[1.4rem] bg-white p-[1.1rem] shadow-[0_0.6rem_2rem_rgba(1,33,105,0.12)]">
            <p className="eyebrow text-ocean">
              0{step + 1} / 0{anatomy.length}
            </p>
            <p className="mt-[0.3rem] font-display text-[1.5rem] font-bold leading-[1.05] tracking-[-0.02em]">{live.title}</p>
            <p className="mt-[0.4rem] text-[0.98rem] leading-[1.45] text-navy/70">{live.copy}</p>
          </div>
        </div>

        {/* Flavour swatches */}
        <div className="absolute bottom-[calc(5.6rem+9.6rem)] left-1/2 flex -translate-x-1/2 items-center gap-[0.5rem] rounded-full bg-white/90 p-[0.4rem] shadow-[0_0.4rem_1.4rem_rgba(1,33,105,0.12)] lg:bottom-[2.2rem] lg:left-[2.5rem] lg:translate-x-0">
          <span className="eyebrow hidden pl-[0.8rem] pr-[0.3rem] text-navy/60 lg:inline">Change flavour</span>
          {flavours.map((flavour) => (
            <button
              key={flavour.id}
              type="button"
              onClick={() => dress(flavour.id)}
              aria-label={`Show ${flavour.name}`}
              aria-pressed={look === flavour.id}
              data-magnetic
              className={`size-[2rem] rounded-full border-[3px] transition-transform duration-300 ease-expo lg:size-[2.1rem] ${
                look === flavour.id ? "scale-110 border-navy" : "border-white hover:scale-110"
              }`}
              style={{ backgroundColor: flavour.tab }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
