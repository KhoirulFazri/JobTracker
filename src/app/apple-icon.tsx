import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  const logoBuffer = fs.readFileSync(
    path.join(process.cwd(), "public", "logo-3d.jpg")
  );
  const dataUri = `data:image/jpeg;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#121215",
          borderRadius: 40,
          overflow: "hidden",
        }}
      >
        <img
          src={dataUri}
          alt=""
          width={220}
          height={220}
          style={{
            objectFit: "cover",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
