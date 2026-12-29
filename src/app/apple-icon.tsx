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
          <path
            d="M6.3 20.5L16 26.2L25.7 20.5"
            stroke="#FAFAFA"
            strokeOpacity="0.28"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.3 15.7L16 21.4L25.7 15.7"
            stroke="#FAFAFA"
            strokeOpacity="0.58"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.15 4.5Q16 4 16.85 4.5L25.95 10Q26.8 10.5 25.95 11L16.85 16.4Q16 16.9 15.15 16.4L6.05 11Q5.2 10.5 6.05 10Z"
            fill="#FAFAFA"
          />
          <path
            d="M12.6 10.55L15 12.3L19.9 9"
            stroke="#09090B"
            strokeWidth="2.25"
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
