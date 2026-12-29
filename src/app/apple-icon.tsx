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
          background:
            "linear-gradient(145deg, #222228 0%, #101014 55%, #070709 100%)",
          borderRadius: 40,
          border: "2px solid rgba(255, 255, 255, 0.18)",
        }}
      >
        <svg
          width="172"
          height="172"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="14"
            cy="14"
            r="8.1"
            fill="#FFFFFF"
            fillOpacity="0.08"
          />
          <circle
            cx="14"
            cy="14"
            r="8.2"
            stroke="#FAFAFA"
            strokeWidth="3.2"
          />
          <path
            d="M12.2 12.3V10.85C12.2 10.27 12.67 9.8 13.25 9.8H14.75C15.33 9.8 15.8 10.27 15.8 10.85V12.3"
            stroke="#FAFAFA"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <rect
            x="9.7"
            y="12.1"
            width="8.6"
            height="6"
            rx="1.4"
            fill="#FAFAFA"
          />
          <path
            d="M19.8 19.8L26.1 26.1"
            stroke="#A1A1AA"
            strokeWidth="3.7"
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
