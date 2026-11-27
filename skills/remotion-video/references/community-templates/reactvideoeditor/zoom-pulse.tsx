"use client";
import React from "react";
interface ZoomPulseProps {
  imageUrl?: string;
  duration?: number;
  minScale?: number;
  maxScale?: number;
}

export const ZoomPulse: React.FC<ZoomPulseProps> = ({
  imageUrl = "https://images.pexels.com/photos/1726310/pexels-photo-1726310.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
  duration = 4,
  minScale = 1,
  maxScale = 1.1,
}) => {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "black",
        overflow: "hidden",
      }}
    >
      {/* 原版用 next/image + styled-jsx(Next.js专属),本地非Next环境改成普通img,
          CSS @keyframes 也不适合Remotion帧渲染(靠真实时间不靠frame),这里去掉,只留静态展示 */}
      <img
        src={imageUrl}
        alt="Zoom Pulse"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${(minScale + maxScale) / 2})`,
        }}
      />
    </div>
  );
};

export default ZoomPulse;
