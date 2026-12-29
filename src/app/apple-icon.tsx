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
          background: "#FFFFFF",
          borderRadius: 40,
        }}
      >
        <svg
          width="180"
          height="180"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="14"
            cy="14"
            r="8.3"
            stroke="#102A56"
            strokeWidth="3.5"
          />
          <path
            d="M12.15 12.2V10.7C12.15 10.12 12.62 9.65 13.2 9.65H14.8C15.38 9.65 15.85 10.12 15.85 10.7V12.2"
            stroke="#102A56"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <rect
            x="9.6"
            y="12"
            width="8.8"
            height="6.2"
            rx="1.4"
            fill="#102A56"
          />
          <path
            d="M19.6 19.6L26.2 26.2"
            stroke="#0FA97A"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
