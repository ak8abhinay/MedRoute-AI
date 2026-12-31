import L from "leaflet";

const drawings = {
  home: `
    <path d="M4 13.5 16 4l12 9.5" />
    <path d="M7 12v15h18V12M13 27v-9h6v9" />
  `,
  ambulance: `
    <path d="M3 11h17v13H3zM20 16h6l4 5v3H20z" />
    <path d="M23 16v5h7M10 15v7M6.5 18.5h7" />
    <path d="M10 13.5v10M6.5 17h7" />
    <circle cx="9" cy="25" r="2.5" />
    <circle cx="25" cy="25" r="2.5" />
  `,
  hospital: `
    <path d="M7 28V5h18v23M4 28h24" />
    <path d="M13 9h6M16 6v6" />
    <path d="M11 16h2M19 16h2M11 21h2M19 21h2" />
    <path d="M14 28v-5h4v5" />
  `,
};

export const createMapIcon = (type, color, size = 38) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        background:${color};
        border:2px solid white;
        border-radius:50%;
        box-shadow:0 2px 6px rgba(0,0,0,.4);
        display:flex;
        align-items:center;
        justify-content:center;
        box-sizing:border-box;
      ">
        <svg viewBox="0 0 32 32" width="25" height="25"
          fill="none" stroke="white" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          ${drawings[type]}
        </svg>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
