import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #26262b 0%, #09090b 65%, #000000 100%)",
          borderRadius: 40,
        }}
      >
        <svg
          width="116"
          height="116"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="7.6"
            cy="11"
            r="1.5"
            fill="#ffffff"
            fillOpacity="0.45"
          />
          <path
            d="M6.75 7.25H17.25"
            stroke="#ffffff"
            strokeWidth="2.35"
            strokeLinecap="round"
          />
          <path
            d="M13.35 7.25V14.35A3.15 3.15 0 0 1 7.05 14.35"
            stroke="#ffffff"
            strokeWidth="2.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
