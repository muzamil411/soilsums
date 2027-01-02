export function PotProfile() {
  return (
    <figure className="border-rule rounded-xl border bg-white p-3">
      <svg
        viewBox="0 0 410 213"
        role="img"
        aria-label="Section of a tapered pot. Measure inside the pot at the soil surface and at the bottom. Depth runs from the soil surface to the inside base."
        className="mx-auto w-full max-w-md"
      >
        <path d="M74 25H336L296 174H114Z" fill="#edd0b3" stroke="#994726" strokeWidth="6" />
        <path d="M85 53H325L293 170H117Z" fill="#79543a" />
        <path d="M82 53H328M111 174H299" stroke="#14482f" strokeWidth="2" strokeDasharray="5 3" />
        <path
          d="M85 50V13H325V50M115 177V192H295V177M78 53H50V174H108"
          fill="none"
          stroke="#14482f"
          strokeWidth="1.5"
        />
        <path d="M130 13H280M128 192H282" stroke="white" strokeWidth="8" />
        <g textAnchor="middle" fontSize="15" fontWeight="600" fill="#14482f">
          <text x="205" y="18">
            Fill diameter (D)
          </text>
          <text x="205" y="197">
            Base diameter (d)
          </text>
          <text transform="translate(39 114) rotate(-90)">Soil depth (h)</text>
          <text x="205" y="112" fill="white">
            Potting mix
          </text>
        </g>
      </svg>
      <figcaption className="text-center text-sm">
        Measure across the soil surface below the rim. Leave any drainage reservoir out of the
        depth.
      </figcaption>
    </figure>
  );
}
